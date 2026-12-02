import React, { useCallback, useEffect, useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { AUDIO_TRACKS } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { AudioTrack } from '../types';
import { dryGroundAudio, type AmbientMood } from '../utils/audioEngine';

type MediaCategory = 'All Audio' | AudioTrack['category'];

function getMoodForTrack(track: AudioTrack): AmbientMood {
  if (track.artworkVariant === 'sunrise') return 'sunrise';
  if (track.category === 'Guided Meditations' || track.artworkVariant === 'river') return 'calm';
  return 'warm';
}

const TrackArtwork: React.FC<{ variant: AudioTrack['artworkVariant'] }> = ({ variant }) => {
  if (variant === 'emblem') {
    return <DryGroundLogo className="w-full h-full rounded-xl" />;
  }
  if (variant === 'river') {
    return (
      <svg className="w-full h-full" viewBox="0 0 64 64">
        <defs>
          <linearGradient id="riverBg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#d8e6de" />
            <stop offset="100%" stopColor="#9ec2b1" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill="url(#riverBg)" />
        <path d="M0 44 Q20 36 36 44 T64 40 L64 64 L0 64 Z" fill="#527d66" opacity="0.55" />
        <ellipse cx="26" cy="40" rx="8" ry="5" fill="#7c6f64" />
        <ellipse cx="38" cy="43" rx="6" ry="3.5" fill="#9a8c80" />
        <circle cx="48" cy="18" r="7" fill="#fdf6e3" opacity="0.8" />
      </svg>
    );
  }
  if (variant === 'journal') {
    return (
      <svg className="w-full h-full" viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#ece2da" />
        <rect x="14" y="12" width="32" height="40" rx="4" fill="#325447" />
        <rect x="18" y="16" width="24" height="32" rx="2" fill="#faf8f5" />
        <line x1="22" y1="24" x2="38" y2="24" stroke="#9ec2b1" strokeWidth="2" />
        <line x1="22" y1="31" x2="38" y2="31" stroke="#9ec2b1" strokeWidth="2" />
        <line x1="22" y1="38" x2="32" y2="38" stroke="#c76348" strokeWidth="2" />
      </svg>
    );
  }
  if (variant === 'sanctuary') {
    return (
      <svg className="w-full h-full" viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#e6ece8" />
        <circle cx="32" cy="30" r="18" fill="#c9ead7" />
        <path d="M16 42 Q32 28 48 42" fill="none" stroke="#1b382b" strokeWidth="2.5" />
        <circle cx="22" cy="38" r="3" fill="#38684f" />
        <circle cx="32" cy="34" r="3" fill="#38684f" />
        <circle cx="42" cy="38" r="3" fill="#38684f" />
      </svg>
    );
  }
  return (
    <svg className="w-full h-full" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="sunBg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d9f99d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#sunBg)" />
      <circle cx="32" cy="28" r="10" fill="#f59e0b" opacity="0.85" />
      <path d="M0 44 L18 32 L32 42 L48 28 L64 42 L64 64 L0 64 Z" fill="#2a4a3b" opacity="0.85" />
    </svg>
  );
};

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const MediaLibrary: React.FC = () => {
  const {
    navigate,
    bookmarkedAudio,
    downloadedAudio,
    toggleAudioBookmark,
    toggleAudioDownload,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MediaCategory>('All Audio');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string>('hero-step1');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.65);
  const [elapsedSec, setElapsedSec] = useState<number>(1455);
  const [notesTrack, setNotesTrack] = useState<AudioTrack | null>(null);
  const [sleepTimerMin, setSleepTimerMin] = useState<number | null>(null);
  const [showTimerModal, setShowTimerModal] = useState(false);

  const heroTrack = AUDIO_TRACKS.find((t) => t.id === activeTrackId) ?? AUDIO_TRACKS[0];
  const progressPct = Math.min(100, Math.round((elapsedSec / heroTrack.durationSec) * 100));

  const startRealPlayback = useCallback(
    (track: AudioTrack, useAmbient: boolean, useVoice: boolean, vol: number) => {
      dryGroundAudio.setVolume(vol);
      if (useAmbient) {
        dryGroundAudio.startAmbient(getMoodForTrack(track));
      } else {
        dryGroundAudio.stopAmbient();
      }
      if (useVoice) {
        const spokenScript = `${track.title}. ${track.speaker}. ${track.notesSummary}`;
        dryGroundAudio.speakScript(spokenScript);
      } else {
        dryGroundAudio.stopSpeech();
      }
    },
    []
  );

  // Stop audio cleanly if user leaves Media Library
  useEffect(() => {
    return () => {
      dryGroundAudio.stopAll();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => (prev + 1 >= heroTrack.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, heroTrack.durationSec]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      dryGroundAudio.stopAll();
      setIsPlaying(false);
    } else {
      startRealPlayback(heroTrack, ambientEnabled, voiceEnabled, volume);
      setIsPlaying(true);
    }
  };

  const categories: MediaCategory[] = [
    'All Audio',
    'Speaker Tapes',
    'Guided Meditations',
    '12-Step Guides',
    'Devotionals & Faith',
    'House Workshops',
  ];

  const catalogTracks = AUDIO_TRACKS.filter((t) => t.id !== 'hero-step1').filter((t) => {
    const matchesCat = category === 'All Audio' || t.category === category;
    const matchesBookmarks = !bookmarksOnly || bookmarkedAudio.includes(t.id);
    const q = search.toLowerCase().trim();
    const matchesQ =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.speaker.toLowerCase().includes(q) ||
      t.badge.toLowerCase().includes(q);
    return matchesCat && matchesBookmarks && matchesQ;
  });

  const selectTrack = (track: AudioTrack) => {
    setActiveTrackId(track.id);
    setElapsedSec(Math.round((track.listenedPercent / 100) * track.durationSec));
    setIsPlaying(true);
    startRealPlayback(track, ambientEnabled, voiceEnabled, volume);
    showToast(`Playing audio: ${track.title}`);
  };

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
        {/* Header Nav & Subtitle Bar */}
        <div className="px-margin pt-3 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate('resident-home', 'push_back')}
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[18px]">
                  graphic_eq
                </span>
                <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
                  Recovery Audio
                </h1>
              </div>
              <p className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span>Dry Ground</span>
                <span className="inline-block w-1 h-1 rounded-full bg-outline-variant" />
                <span>Nashville Sanctuary</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              aria-label="Saved Bookmarks"
              onClick={() => {
                setBookmarksOnly((v) => !v);
                showToast(!bookmarksOnly ? 'Showing bookmarked audio' : 'Showing all audio');
              }}
              className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                bookmarksOnly
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">bookmark</span>
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm bg-surface-container-high flex items-center justify-center p-1">
              <DryGroundLogo className="w-full h-full rounded-full" />
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="px-margin mt-2 flex items-center gap-space-sm">
          <div className="flex-1 bg-surface-container-lowest rounded-full shadow-sm flex items-center px-4 py-2.5 gap-2.5">
            <span className="material-symbols-outlined text-outline text-[20px]">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search speaker tapes, breathwork..."
              className="w-full bg-transparent border-0 p-0 text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:ring-0 focus:outline-none"
            />
          </div>
          <button
            type="button"
            aria-label="Filter audio"
            onClick={() => {
              setCategory('All Audio');
              setBookmarksOnly(false);
              setSearch('');
              showToast('Audio filters reset');
            }}
            className="relative w-11 h-11 rounded-full bg-surface-container-lowest shadow-sm flex items-center justify-center text-on-surface active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
            {(category !== 'All Audio' || bookmarksOnly) && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-tertiary-container" />
            )}
          </button>
        </div>

        {/* Scrollable Categories */}
        <div className="mt-4 overflow-x-auto no-scrollbar px-margin flex items-center gap-2">
          {categories.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md shadow-sm transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface active:bg-surface-container'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Offline Status Pill */}
        <div className="px-margin mt-3">
          <div className="bg-secondary-container/50 px-3.5 py-2 rounded-xl flex items-center justify-between text-on-secondary-container">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">cloud_done</span>
              <span className="font-label-sm text-label-sm">
                {downloadedAudio.length} talks saved for offline listening
              </span>
            </div>
            <span className="font-label-sm text-label-sm opacity-75">No Wi-Fi needed</span>
          </div>
        </div>

        {/* Continue Listening (Hero Card) */}
        <div className="px-margin mt-4">
          <div className="relative overflow-hidden rounded-2xl bg-primary text-on-primary shadow-lg p-5">
            <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-secondary opacity-30 blur-2xl pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary-container text-tertiary-fixed font-label-sm text-label-sm uppercase">
                  <span
                    className={`w-1.5 h-1.5 rounded-full bg-tertiary-fixed ${
                      isPlaying ? 'animate-ping' : ''
                    }`}
                  />
                  {heroTrack.badge}
                </span>
                <h2 className="mt-2.5 font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">
                  {heroTrack.title}
                </h2>
                <p className="font-body-sm text-body-sm text-surface-variant/90 mt-0.5">
                  {heroTrack.speaker}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-surface-container-lowest/10 backdrop-blur-md flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                <TrackArtwork variant={heroTrack.artworkVariant} />
              </div>
            </div>

            {/* Scrubber & Time */}
            <div className="relative z-10 mt-5">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setElapsedSec(Math.round(ratio * heroTrack.durationSec));
                }}
                className="w-full bg-surface-container-highest/20 rounded-full h-1.5 overflow-hidden cursor-pointer"
              >
                <div
                  className="bg-tertiary-fixed-dim h-full rounded-full transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5 text-surface-variant font-label-sm text-label-sm">
                <span>{formatTime(elapsedSec)}</span>
                <span>{heroTrack.durationLabel}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="relative z-10 mt-3 pt-2 flex items-center justify-between">
              <div className="flex items-center gap-4 text-surface-container-lowest">
                <button
                  type="button"
                  aria-label="Rewind 15 seconds"
                  onClick={() => setElapsedSec((s) => Math.max(0, s - 15))}
                  className="active:scale-90 transition-transform"
                >
                  <span className="material-symbols-outlined text-[24px]">replay_10</span>
                </button>
                <button
                  type="button"
                  data-testid="media-play-toggle"
                  aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
                  onClick={handleTogglePlay}
                  className="w-12 h-12 rounded-full bg-surface-container-lowest text-primary shadow-md flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                >
                  <span className="material-symbols-outlined material-symbols-filled text-[28px]">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Fast forward 30 seconds"
                  onClick={() => setElapsedSec((s) => Math.min(heroTrack.durationSec, s + 30))}
                  className="active:scale-90 transition-transform"
                >
                  <span className="material-symbols-outlined text-[24px]">forward_30</span>
                </button>
              </div>

              <div className="flex items-center gap-1 h-6 px-3 rounded-lg bg-surface-container-lowest/10">
                <span className={`w-0.5 h-3 bg-tertiary-fixed rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
                <span className={`w-0.5 h-5 bg-tertiary-fixed rounded-full ${isPlaying ? 'animate-bounce' : ''}`} />
                <span className={`w-0.5 h-2 bg-tertiary-fixed rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
                <span className={`w-0.5 h-6 bg-tertiary-fixed rounded-full ${isPlaying ? 'animate-bounce' : ''}`} />
                <span className={`w-0.5 h-3 bg-tertiary-fixed rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
              </div>

              <button
                type="button"
                aria-label="Downloaded offline"
                onClick={() => toggleAudioDownload(heroTrack.id)}
                className="text-surface-container-lowest opacity-90 active:scale-90 transition-transform"
              >
                <span className="material-symbols-outlined text-[22px]">
                  {downloadedAudio.includes(heroTrack.id) ? 'download_done' : 'file_download'}
                </span>
              </button>
            </div>

            {/* Real Audio Engine Controls: Ambient Soundscape, Voice Narration & Volume */}
            <div className="relative z-10 mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !ambientEnabled;
                    setAmbientEnabled(next);
                    if (isPlaying) {
                      if (next) dryGroundAudio.startAmbient(getMoodForTrack(heroTrack));
                      else dryGroundAudio.stopAmbient();
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    ambientEnabled ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60'
                  }`}
                >
                  Soundscape: {ambientEnabled ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceEnabled;
                    setVoiceEnabled(next);
                    if (isPlaying) {
                      if (next) {
                        dryGroundAudio.speakScript(
                          `${heroTrack.title}. ${heroTrack.speaker}. ${heroTrack.notesSummary}`
                        );
                      } else {
                        dryGroundAudio.stopSpeech();
                      }
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    voiceEnabled ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60'
                  }`}
                >
                  Voice Narration: {voiceEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <label className="flex items-center gap-2 text-white/90">
                <span>Vol</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  aria-label="Audio volume"
                  value={volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    dryGroundAudio.setVolume(v);
                  }}
                  className="w-20 accent-emerald-300"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Section Header */}
        <div className="px-margin mt-6 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <h3 className="font-headline-md text-headline-md text-on-surface">Curated Sessions</h3>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              Nashville Catalog
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCategory('All Audio');
              setBookmarksOnly(false);
              setSearch('');
            }}
            className="font-label-md text-label-md text-secondary font-semibold hover:underline"
          >
            View All
          </button>
        </div>

        {/* Audio Episode Cards Stack */}
        <div className="px-margin mt-3 flex flex-col gap-3">
          {catalogTracks.map((track) => {
            const isDownloaded = downloadedAudio.includes(track.id);
            const isBookmarked = bookmarkedAudio.includes(track.id);
            const isCurrent = activeTrackId === track.id;

            if (track.id === 'a1') {
              return (
                <div
                  key={track.id}
                  onClick={() => selectTrack(track)}
                  className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3 active:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm bg-surface-container p-1.5">
                      <TrackArtwork variant={track.artworkVariant} />
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <span className="material-symbols-outlined material-symbols-filled text-white text-[24px]">
                          {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold">
                          {track.badge}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">schedule</span>
                          {track.durationLabel}
                        </span>
                      </div>
                      <h4 className="font-title-md text-title-md text-on-surface font-semibold truncate mt-1">
                        {track.title}
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        {track.speaker}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex-1 max-w-[180px]">
                      <div className="w-full bg-surface-container-highest rounded-full h-1">
                        <div
                          className="bg-secondary h-full rounded-full"
                          style={{ width: `${track.listenedPercent}%` }}
                        />
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant block mt-1">
                        {track.listenedPercent}% listened
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                      <span className="flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[14px]">headphones</span>
                        {track.playsLabel}
                      </span>
                      <button
                        type="button"
                        aria-label="Bookmark talk"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAudioBookmark(track.id);
                        }}
                        className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface active:scale-95 transition-transform"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isBookmarked ? 'bookmark_added' : 'bookmark_border'}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label="Download talk"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAudioDownload(track.id);
                        }}
                        className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface active:scale-95 transition-transform"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isDownloaded ? 'download_done' : 'file_download'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            if (track.hasWorkbook) {
              return (
                <div
                  key={track.id}
                  onClick={() => selectTrack(track)}
                  className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-2.5 active:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm bg-surface-container">
                      <TrackArtwork variant={track.artworkVariant} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-semibold">
                          {track.badge}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {track.durationLabel}
                        </span>
                      </div>
                      <h4 className="font-title-md text-title-md text-on-surface font-semibold truncate mt-1">
                        {track.title}
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        {track.speaker}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Play ${track.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectTrack(track);
                      }}
                      className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center active:scale-90 transition-transform shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                        {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-secondary">
                      <span className="material-symbols-outlined text-[15px]">description</span>
                      PDF Workbook Included
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setNotesTrack(track);
                      }}
                      className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface font-semibold"
                    >
                      View Notes
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={track.id}
                onClick={() => selectTrack(track)}
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3.5 active:bg-surface-container-low transition-colors cursor-pointer"
              >
                <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm bg-surface-container">
                  <TrackArtwork variant={track.artworkVariant} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-label-sm text-label-sm font-semibold ${
                        track.badge === 'Meditation'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : track.badge === 'Speaker Tape'
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {track.badge}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                      {track.durationLabel}
                    </span>
                  </div>
                  <h4 className="font-title-md text-title-md text-on-surface font-semibold truncate mt-1">
                    {track.title}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                    {track.speaker}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Play ${track.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectTrack(track);
                  }}
                  className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-secondary active:scale-90 transition-transform shrink-0"
                >
                  <span className="material-symbols-outlined material-symbols-filled text-[24px]">
                    {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Mini Helper Bar */}
        <div className="px-margin mt-6">
          <div className="bg-surface-container p-3 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary text-[20px]">volume_up</span>
              <div>
                <p className="font-label-sm text-label-sm text-on-surface font-semibold">
                  {sleepTimerMin ? `Sleep Timer: ${sleepTimerMin} min` : 'Sleep Timer Available'}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[12px]">
                  Auto-stop audio during evening rest
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowTimerModal(true)}
              className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface font-label-sm text-label-sm shadow-sm active:scale-95 transition-transform"
            >
              {sleepTimerMin ? 'Edit Timer' : 'Set Timer'}
            </button>
          </div>
        </div>
      </div>

      {/* Workbook Notes Modal */}
      {notesTrack && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setNotesTrack(null)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-primary">{notesTrack.title}</h3>
              <button
                type="button"
                onClick={() => setNotesTrack(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-secondary font-semibold">{notesTrack.speaker}</p>
            <div className="p-3.5 rounded-xl bg-surface-container-low text-xs text-on-surface leading-relaxed">
              {notesTrack.notesSummary}
            </div>
            <button
              type="button"
              onClick={() => setNotesTrack(null)}
              className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold"
            >
              Done Reading
            </button>
          </div>
        </div>
      )}

      {/* Sleep Timer Modal */}
      {showTimerModal && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowTimerModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline-md text-primary">Set Evening Sleep Timer</h3>
            <div className="grid grid-cols-3 gap-2">
              {[15, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setSleepTimerMin(m);
                    setShowTimerModal(false);
                    showToast(`Audio sleep timer set for ${m} minutes`);
                  }}
                  className="py-2.5 rounded-xl bg-surface-container hover:bg-secondary-container text-primary text-xs font-bold"
                >
                  {m} mins
                </button>
              ))}
            </div>
            {sleepTimerMin && (
              <button
                type="button"
                onClick={() => {
                  setSleepTimerMin(null);
                  setShowTimerModal(false);
                  showToast('Sleep timer cleared');
                }}
                className="w-full py-2 rounded-xl bg-surface-container-high text-xs font-semibold text-on-surface-variant"
              >
                Turn Off Timer
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
