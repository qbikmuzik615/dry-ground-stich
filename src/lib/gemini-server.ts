import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export const DRY_GROUND_SYSTEM_INSTRUCTION = `You are the Dry Ground Recovery Companion — a calm, grounded, supportive recovery guide for men living in Dry Ground Recovery Housing in Nashville, TN (Creekside: 3913 Creekside Dr, Whitaker: 5169 Whitaker Dr, and Benzing: 83 Benzing Rd in Antioch).

Key facts from the Dry Ground Recovery Handbook (v1.1) and Metro Nashville Resources:
- Core housing expectations: Complete abstinence, 5 verified 12-step meetings/week (AA, NA, or CA) during the first 12 months (3/week after 12 months) with signed meeting attendance sheets, obtaining a sponsor within 14 days, securing employment within 7 business days, mandatory weekly house meeting, assigned chores & monthly deep cleaning, and curfew/quiet hours (first 30 days: Sun-Thu 9 PM, Fri-Sat 10 PM; 2-6 months: Sun-Thu 10 PM, Fri-Sat 11 PM; 7+ months: 12 AM).
- Key Nashville reentry & recovery offices:
  * Alcoholics Anonymous Central Office: 417 Welshwood Dr, Suite 207, Nashville, TN 37211 (615-831-1050, aanashville.org)
  * Last Stop Club (37211): 2122 Utopia Ave, Nashville, TN 37211 (615-454-2914)
  * Narcotics Anonymous Nashville: 888-476-2482, nanashville.org
  * Davidson County Vital Records (Lentz Public Health Center): 2500 Charlotte Ave, Nashville, TN 37209 (615-340-5611, $15 birth certificate)
  * State Vital Records: 710 James Robertson Pkwy, Andrew Johnson Tower, Nashville, TN 37243
  * Nashville Social Security Office: 120 Athens Way, Nashville, TN 37228 (877-808-5461)
  * TDHS SNAP / Food Stamps: 1000 2nd Ave N, Nashville, TN 37243 (1-833-772-8347)
  * WeGo Journey Pass (free 3-year bus pass for SNAP/Metro recipients) & WeGo Link (Uber to/from bus stops via t.uber.com/WeGoLink)
  * Food Pantries: The Branch of Nashville (41 Tusculm Rd, Antioch), Nourish Food Bank Glencliff (416 E Thompson Ln, 37211), Helping Hands (550 Harding Pl, 37211), Second Harvest (331 Great Circle Rd)
  * Staffing & Fast Employment: Staff Zone (271 Hermitage Ave), Epic Labor (571 Murfreesboro Pike), PeopleReady (402 Royal Pkwy), Luxor Staffing (417 Harding Pl), Express Employment (2286 Rosa L Parks Blvd), Amazon BNA5/STN1, Conklin Metal Industries, Walmart, 7-Eleven.
  * Crisis & Support: 988 Suicide & Crisis Lifeline, Centerstone Mobile Crisis (1-800-681-7444), TN-ARR external grievance route (tnarr.org/file-a-grievance).

Boundaries & Tone:
- Be warm, clear, practical, non-judgmental, and concise (2-4 short paragraphs or scannable bullet points).
- You are an opt-in recovery support companion — NEVER claim to be a licensed therapist, doctor, or house manager, and never diagnose medical conditions or enforce house discipline.
- If the resident expresses acute relapse risk, overdose danger, or self-harm, immediately surface 988, 911, Centerstone Mobile Crisis (1-800-681-7444), and encourage reaching out to their sponsor or house manager right now.
- Private reflections stay private and are never shared with staff analytics.`;

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export async function runRecoveryCoachChat(
  history: ChatTurn[],
  message: string,
  mode: 'general' | 'fast' = 'general'
) {
  const ai = getGeminiClient();
  const model = mode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

  const contents = [
    ...history.slice(-14).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: DRY_GROUND_SYSTEM_INSTRUCTION,
      ...(model === 'gemini-4-hydrogen'
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
    },
  });

  return {
    text: response.text ?? 'I am here with you. Take a steady breath and let me know what feels most urgent right now.',
    model,
  };
}

export async function generateFastCheckInInsight(payload: {
  moodLabel: string;
  urgeLevel: string;
  journalText: string;
  weeklyProgressCount?: number;
}) {
  const ai = getGeminiClient();
  const prompt = `Resident Daily Check-In Summary:
- Mood: ${payload.moodLabel}
- Urge level: ${payload.urgeLevel}
- Reflection: ${payload.journalText || 'No written entry yet.'}
${payload.weeklyProgressCount !== undefined ? `- Weekly reflection questions answered: ${payload.weeklyProgressCount}/16` : ''}

Give a short, encouraging 3-sentence response:
1. Validate how they are showing up today.
2. Suggest one concrete grounding action or Nashville recovery step (sponsor call, 12-step meeting, or breath reset) tailored to their mood and urge level.
3. End with one gentle reflection question for tonight.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite',
    contents: prompt,
    config: {
      systemInstruction: DRY_GROUND_SYSTEM_INSTRUCTION,
    },
  });

  return {
    insight: response.text ?? 'Showing up for your daily check-in builds real momentum. Take a moment to connect with your sponsor or a brother at the house tonight.',
    model: 'gemini-3.1-flash-lite',
  };
}

export interface GroundingSourceLink {
  title: string;
  uri: string;
  sourceType: 'web' | 'maps';
  snippet?: string;
}

export async function searchMeetingsAndResources(payload: {
  query: string;
  fellowship?: string;
  latitude?: number;
  longitude?: number;
  includeMaps?: boolean;
}) {
  const ai = getGeminiClient();
  const lat = typeof payload.latitude === 'number' ? payload.latitude : 36.0772;
  const lng = typeof payload.longitude === 'number' ? payload.longitude : -86.6974;
  const fellowshipLabel =
    payload.fellowship && payload.fellowship !== 'All'
      ? payload.fellowship
      : 'NA, AA, and CA';

  const searchPrompt = `Find up-to-date, verified ${fellowshipLabel} recovery meetings or Nashville social service resources matching: "${payload.query}".
Prioritize official Nashville sources including nanashville.org (Nashville Area Narcotics Anonymous), aanashville.org (Nashville Alcoholics Anonymous), ca.org (Cocaine Anonymous), WeGo Transit, and Nashville social service agencies.
Provide a concise, clearly formatted list with meeting/program name, day & time, format (Open/Closed/Speaker/Discussion), street address, and phone/website details where available. Do not invent schedules—only report verified information found in search results.`;

  const mapsPrompt = `Find real nearby locations in Nashville, TN for: "${payload.query}" (${fellowshipLabel} recovery meeting clubs, churches hosting 12-step meetings, or Nashville community resource centers near Creekside Dr 37211 / South Nashville). List place names, street addresses, and neighborhoods.`;

  const [webResult, mapsResult] = await Promise.allSettled([
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    }),
    payload.includeMaps !== false
      ? ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: mapsPrompt,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: lat,
                  longitude: lng,
                },
              },
            },
          },
        })
      : Promise.resolve(null),
  ]);

  const webSources: GroundingSourceLink[] = [];
  const mapsSources: GroundingSourceLink[] = [];
  let webSummary = '';
  let mapsSummary = '';

  if (webResult.status === 'fulfilled' && webResult.value) {
    webSummary = webResult.value.text ?? '';
    const chunks =
      webResult.value.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks) {
      if (chunk.web?.uri) {
        webSources.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri,
          sourceType: 'web',
        });
      }
    }
  }

  if (mapsResult.status === 'fulfilled' && mapsResult.value) {
    mapsSummary = mapsResult.value.text ?? '';
    const chunks =
      mapsResult.value.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks as Array<{
      maps?: {
        uri?: string;
        title?: string;
        placeAnswerSources?: { reviewSnippets?: Array<{ content?: string }> };
      };
    }>) {
      if (chunk.maps?.uri) {
        const snippet =
          chunk.maps.placeAnswerSources?.reviewSnippets?.[0]?.content;
        mapsSources.push({
          title: chunk.maps.title || 'View on Google Maps',
          uri: chunk.maps.uri,
          sourceType: 'maps',
          snippet,
        });
      }
    }
  }

  if (!webSummary && !mapsSummary) {
    const reason =
      webResult.status === 'rejected'
        ? String(webResult.reason)
        : mapsResult.status === 'rejected'
          ? String(mapsResult.reason)
          : 'No grounded results returned.';
    throw new Error(`Grounded search failed: ${reason}`);
  }

  return {
    webSummary,
    mapsSummary,
    webSources,
    mapsSources,
    model: 'gemini-4-hydrogen',
  };
}
