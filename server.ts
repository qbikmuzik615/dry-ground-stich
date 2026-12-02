import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Modality } from '@google/genai';
import type { LiveServerMessage } from '@google/genai';
import { WebSocketServer } from 'ws';
import {
  createCheckInRecord,
  createHouseAnnouncement,
  createMeetingAttendanceRecord,
  createResidentRequestRecord,
  getAdminOverviewRecords,
  getOrCreateUser,
  getResidentSyncData,
  saveRulesSignature,
  updateRequestStatus,
  upsertHabitRecord,
} from './src/db/repository.ts';
import {
  DRY_GROUND_SYSTEM_INSTRUCTION,
  generateFastCheckInInsight,
  getGeminiClient,
  runRecoveryCoachChat,
  searchMeetingsAndResources,
} from './src/lib/gemini-server.ts';
import type { ChatTurn } from './src/lib/gemini-server.ts';
import { requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefix = `${flag}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

const PORT = Number(getCliArg('--port')) || Number(process.env.PORT) || 3000;
const HOST = getCliArg('--host') || '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Public runtime config (browser-safe Maps key only; never exposes GEMINI_API_KEY or SQL secrets)
  app.get('/api/config', (_req, res) => {
    const googleMapsApiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({
      googleMapsApiKey,
      hasGemini: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // ── Gemini AI Routes (Server-Side Only) ─────────────────────────────────

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history, mode } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Please enter a message.' });
      }
      if (message.length > 2500) {
        return res.status(400).json({ error: 'Message is too long (max 2500 characters).' });
      }

      const safeHistory: ChatTurn[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurn =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-14)
        : [];

      const safeMode = mode === 'fast' ? 'fast' : 'general';
      const result = await runRecoveryCoachChat(safeHistory, message.trim(), safeMode);
      return res.json(result);
    } catch (error) {
      console.error('Gemini chat error:', error);
      const errMsg = error instanceof Error ? error.message : 'Unable to reach Recovery Coach.';
      return res.status(502).json({ error: errMsg });
    }
  });

  app.post('/api/ai/checkin-insight', async (req, res) => {
    try {
      const { moodLabel, urgeLevel, journalText, weeklyProgressCount } = req.body ?? {};
      if (typeof moodLabel !== 'string' || typeof urgeLevel !== 'string') {
        return res.status(400).json({ error: 'Mood and urge level are required.' });
      }

      const result = await generateFastCheckInInsight({
        moodLabel: moodLabel.slice(0, 60),
        urgeLevel: urgeLevel.slice(0, 40),
        journalText: typeof journalText === 'string' ? journalText.slice(0, 2500) : '',
        weeklyProgressCount:
          typeof weeklyProgressCount === 'number' ? weeklyProgressCount : undefined,
      });
      return res.json(result);
    } catch (error) {
      console.error('Gemini check-in insight error:', error);
      const errMsg = error instanceof Error ? error.message : 'Unable to generate insight.';
      return res.status(502).json({ error: errMsg });
    }
  });

  app.post('/api/ai/meetings-search', async (req, res) => {
    try {
      const { query, fellowship, latitude, longitude, includeMaps } = req.body ?? {};
      if (typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'Enter a search query, ZIP code, or fellowship.' });
      }

      const result = await searchMeetingsAndResources({
        query: query.trim().slice(0, 300),
        fellowship: typeof fellowship === 'string' ? fellowship.slice(0, 32) : 'All',
        latitude: typeof latitude === 'number' ? latitude : undefined,
        longitude: typeof longitude === 'number' ? longitude : undefined,
        includeMaps: includeMaps !== false,
      });
      return res.json(result);
    } catch (error) {
      console.error('Gemini meetings/resources grounding error:', error);
      const errMsg = error instanceof Error ? error.message : 'Unable to search live meetings.';
      return res.status(502).json({ error: errMsg });
    }
  });

  // ── Authenticated Resident Cloud SQL Routes ─────────────────────────────

  app.get('/api/resident/sync', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || `${uid}@dryground.local`;
      const name = req.user!.name || email.split('@')[0];
      await getOrCreateUser(uid, email, name);
      const data = await getResidentSyncData(uid);
      return res.json(data);
    } catch (error) {
      console.error('Sync route failed:', error);
      return res.status(500).json({ error: 'Unable to sync resident records right now.' });
    }
  });

  app.post('/api/resident/rules-sign', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { signatureName } = req.body ?? {};
      if (typeof signatureName !== 'string' || !signatureName.trim()) {
        return res.status(400).json({ error: 'Signature name is required.' });
      }
      const uid = req.user!.uid;
      await getOrCreateUser(uid, req.user!.email || '', req.user!.name);
      const updated = await saveRulesSignature(uid, signatureName);
      return res.json({ user: updated });
    } catch (error) {
      console.error('Rules sign failed:', error);
      return res.status(500).json({ error: 'Unable to save handbook signature.' });
    }
  });

  app.post('/api/resident/checkins', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { moodIndex, moodIntensity, urgeLevel, journalText, weeklyAnswersJson, aiReflection } =
        req.body ?? {};
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        req.user!.name
      );
      const saved = await createCheckInRecord(user.id, {
        moodIndex: typeof moodIndex === 'number' ? moodIndex : 2,
        moodIntensity: typeof moodIntensity === 'number' ? moodIntensity : 3,
        urgeLevel: typeof urgeLevel === 'string' ? urgeLevel : 'None',
        journalText: typeof journalText === 'string' ? journalText : '',
        weeklyAnswersJson: typeof weeklyAnswersJson === 'string' ? weeklyAnswersJson : '{}',
        aiReflection: typeof aiReflection === 'string' ? aiReflection : '',
      });
      return res.status(201).json({ checkIn: saved });
    } catch (error) {
      console.error('Check-in save failed:', error);
      return res.status(500).json({ error: 'Unable to save check-in.' });
    }
  });

  app.post('/api/resident/attendance', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { fellowship, meetingName, address, chairInitials } = req.body ?? {};
      if (typeof meetingName !== 'string' || !meetingName.trim()) {
        return res.status(400).json({ error: 'Meeting name is required.' });
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        req.user!.name
      );
      const saved = await createMeetingAttendanceRecord(user.id, {
        fellowship: typeof fellowship === 'string' ? fellowship : 'NA',
        meetingName: meetingName.trim(),
        address: typeof address === 'string' ? address : 'Nashville, TN',
        chairInitials: typeof chairInitials === 'string' ? chairInitials : '',
      });
      return res.status(201).json({ attendance: saved });
    } catch (error) {
      console.error('Attendance log failed:', error);
      return res.status(500).json({ error: 'Unable to save attendance slip.' });
    }
  });

  app.post('/api/resident/requests', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { house, category, subject, details, confidential } = req.body ?? {};
      if (
        typeof subject !== 'string' ||
        !subject.trim() ||
        typeof details !== 'string' ||
        !details.trim()
      ) {
        return res.status(400).json({ error: 'Subject and details are required.' });
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        req.user!.name
      );
      const saved = await createResidentRequestRecord(user.id, {
        house: typeof house === 'string' ? house : user.house,
        category: typeof category === 'string' ? category : 'feedback',
        subject: subject.trim(),
        details: details.trim(),
        confidential: Boolean(confidential),
      });
      return res.status(201).json({ request: saved });
    } catch (error) {
      console.error('Resident request save failed:', error);
      return res.status(500).json({ error: 'Unable to submit request.' });
    }
  });

  app.post('/api/resident/habits', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { habitKey, title, category, completed } = req.body ?? {};
      if (typeof habitKey !== 'string' || !habitKey.trim()) {
        return res.status(400).json({ error: 'Habit key is required.' });
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        req.user!.name
      );
      const saved = await upsertHabitRecord(user.id, {
        habitKey: habitKey.trim(),
        title: typeof title === 'string' ? title : habitKey,
        category: typeof category === 'string' ? category : 'habits',
        completed: Boolean(completed),
      });
      return res.json({ habit: saved });
    } catch (error) {
      console.error('Habit upsert failed:', error);
      return res.status(500).json({ error: 'Unable to update habit.' });
    }
  });

  // ── Admin / House Manager Operational Routes ────────────────────────────

  app.get('/api/admin/overview', requireAuth, async (_req: AuthRequest, res) => {
    try {
      const overview = await getAdminOverviewRecords();
      return res.json(overview);
    } catch (error) {
      console.error('Admin overview failed:', error);
      return res.status(500).json({ error: 'Unable to load house overview.' });
    }
  });

  app.post('/api/admin/announcements', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { house, title, body } = req.body ?? {};
      if (typeof title !== 'string' || !title.trim() || typeof body !== 'string' || !body.trim()) {
        return res.status(400).json({ error: 'Title and message body are required.' });
      }
      const created = await createHouseAnnouncement(req.user!.uid, {
        house: typeof house === 'string' ? house : 'All Houses',
        title: title.trim(),
        body: body.trim(),
      });
      return res.status(201).json({ announcement: created });
    } catch (error) {
      console.error('Announcement creation failed:', error);
      return res.status(500).json({ error: 'Unable to post announcement.' });
    }
  });

  app.patch('/api/admin/requests/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const requestId = Number(req.params.id);
      const { status } = req.body ?? {};
      const allowed = new Set(['open', 'in_review', 'resolved']);
      if (!Number.isInteger(requestId) || typeof status !== 'string' || !allowed.has(status)) {
        return res.status(400).json({ error: 'Invalid request ID or status.' });
      }
      const updated = await updateRequestStatus(requestId, status);
      return res.json({ request: updated });
    } catch (error) {
      console.error('Request status update failed:', error);
      return res.status(500).json({ error: 'Unable to update request.' });
    }
  });

  // ── Vite Dev Middleware or Production Static Bundle ─────────────────────

  if (!isProd) {
    // In Cloud Run dev preview (HMR disabled), intercept /@vite/client so Vite
    // still mounts dev CSS & modules without opening a failing port-24678 WebSocket.
    const noHmrViteClientModule = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url) {
  return url;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`;
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(noHmrViteClientModule);
    });

    let viteMiddleware: express.RequestHandler | null = null;
    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            ws: false,
            hmr: false,
            watch: null,
          },
          appType: 'spa',
        })
      )
      .then((vite) => {
        viteMiddleware = vite.middlewares;
        return vite;
      })
      .catch((err) => {
        console.error('Failed to initialize Vite middleware:', err);
        throw err;
      });

    app.use((req, res, next) => {
      if (viteMiddleware) {
        return viteMiddleware(req, res, next);
      }
      viteReady
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // ── HTTP Server + Gemini Live API WebSocket Bridge (/live) ──────────────

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on('connection', async (clientWs) => {
    let liveSession: Awaited<ReturnType<ReturnType<typeof getGeminiClient>['live']['connect']>> | null =
      null;

    try {
      const ai = getGeminiClient();
      liveSession = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `${DRY_GROUND_SYSTEM_INSTRUCTION}\n\nVoice mode instructions: Keep spoken replies warm, calm, conversational, and concise (2 to 3 short sentences at a time) so the resident feels supported in a real-time voice conversation.`,
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(JSON.stringify({ ready: true }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== clientWs.OPEN) return;

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ turnComplete: true }));
            }
          },
          onerror: (err) => {
            console.error('Gemini Live session error:', err);
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(
                JSON.stringify({ error: 'Voice coach connection encountered an error.' })
              );
            }
          },
          onclose: () => {
            if (clientWs.readyState === clientWs.OPEN) {
              clientWs.send(JSON.stringify({ closed: true }));
            }
          },
        },
      });
    } catch (error) {
      console.error('Failed to connect Gemini Live API:', error);
      if (clientWs.readyState === clientWs.OPEN) {
        clientWs.send(
          JSON.stringify({
            error:
              error instanceof Error
                ? error.message
                : 'Unable to start live voice session.',
          })
        );
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession) return;
      try {
        const parsed = JSON.parse(raw.toString());
        if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
          liveSession.sendRealtimeInput({
            audio: {
              data: parsed.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (typeof parsed.text === 'string' && parsed.text.trim().length > 0) {
          liveSession.sendRealtimeInput({
            text: parsed.text.trim(),
          });
        }
      } catch (err) {
        console.error('Invalid client message on /live:', err);
      }
    });

    clientWs.on('close', () => {
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // ignore close errors
        }
        liveSession = null;
      }
    });
  });

  server.listen(PORT, HOST, () => {
    console.log(`Dry Ground Recovery server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
