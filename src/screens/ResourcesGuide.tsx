import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  HANDBOOK_HOW_TO_STEPS,
  METRO_NASHVILLE_RESOURCES,
  NASHVILLE_RESOURCE_CATEGORIES,
} from '../data/nashvilleHandbookData';
import { filterNashvilleResources, isSafeExternalUrl } from '../utils/recoveryLogic';

interface GroundedResourceResponse {
  answer: string;
  webSources: Array<{ title: string; uri: string }>;
  mapsSources: Array<{ title: string; uri: string }>;
}

export const ResourcesGuide: React.FC = () => {
  const { navigate, openWorkspaceTab, completedHowToSteps, toggleHowToStep, showToast } = useApp();
  const { apiFetch } = useAuth();

  const [activeTab, setActiveTab] = useState<'howto' | 'directory'>('howto');
  const [expandedStep, setExpandedStep] = useState<number | null>(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [liveSearching, setLiveSearching] = useState(false);
  const [liveResult, setLiveResult] = useState<GroundedResourceResponse | null>(null);

  const filteredResources = filterNashvilleResources(
    METRO_NASHVILLE_RESOURCES,
    selectedCategory,
    query
  );

  const progressPct = Math.round(
    (completedHowToSteps.length / HANDBOOK_HOW_TO_STEPS.length) * 100
  );

  const handleLiveSearch = async () => {
    const searchTopic =
      query.trim() ||
      (selectedCategory !== 'All'
        ? `${selectedCategory} services near 37211 Nashville TN`
        : 'Free food pantries, WeGo Journey Pass, and same-day pay staffing near 37211 Nashville TN');

    setLiveSearching(true);
    try {
      const data = await apiFetch<GroundedResourceResponse>('/api/ai/meetings-search', {
        method: 'POST',
        body: JSON.stringify({
          query: searchTopic,
          fellowship: 'Nashville Social Services',
          latitude: 36.0772,
          longitude: -86.6974,
          includeMaps: true,
        }),
      });
      setLiveResult(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to verify live resources right now.');
    } finally {
      setLiveSearching(false);
    }
  };

  return (
    <div className="w-full h-full bg-[#F7F5EE] text-slate-900 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="parchment" />

      {/* Header */}
      <header className="px-4 pt-1 pb-3 border-b border-stone-200/80 bg-[#F7F5EE]/95 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Go Back"
            onClick={() => navigate('approach-2-focused', 'push_back')}
            className="w-9 h-9 rounded-full bg-white border border-stone-200 flex items-center justify-center text-[#1B332B] shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <DryGroundLogo className="w-6 h-6 rounded-md" />
              <h1 className="font-newsreader text-lg font-semibold text-[#1B332B]">
                Handbook &amp; Resources
              </h1>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D6857]">
              Metro Nashville Resident Support
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('requests-feedback', 'push')}
            className="px-2.5 py-1.5 rounded-xl bg-[#244238] text-white text-[10px] font-bold shadow-sm"
          >
            Requests
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 gap-1.5 mt-3 p-1 rounded-2xl bg-stone-200/70">
          <button
            type="button"
            onClick={() => setActiveTab('howto')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'howto'
                ? 'bg-white text-[#1B332B] shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>10-Step How-To</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'directory'
                ? 'bg-white text-[#1B332B] shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Nashville Directory</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3.5 pb-10">
        {activeTab === 'howto' ? (
          <>
            {/* Progress Summary */}
            <section className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#244238]">
                  Move-In Essentials Checklist
                </h2>
                <span className="text-xs font-bold text-emerald-700">
                  {completedHowToSteps.length} / {HANDBOOK_HOW_TO_STEPS.length} done ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full bg-[#244238] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-stone-600 mt-2 leading-relaxed">
                Step-by-step handbook guide for IDs, SNAP, free 3-year WeGo Journey Pass, food
                pantries, Uber WeGo Link, employment within 7 business days, and sponsors.
              </p>
              <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openWorkspaceTab('docs-gmail')}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold text-center cursor-pointer"
                >
                  Resume Doc &amp; Gmail Job Toolkit
                </button>
                <button
                  type="button"
                  onClick={() => openWorkspaceTab('tasks-contacts')}
                  className="px-3 py-2 rounded-xl bg-[#EAF0EB] hover:bg-[#DCE7DE] text-[#1B332B] text-[11px] font-bold cursor-pointer"
                >
                  Sync Tasks
                </button>
              </div>
            </section>

            {/* 10 Handbook Steps */}
            <section className="space-y-2.5">
              {HANDBOOK_HOW_TO_STEPS.map((step) => {
                const isDone = completedHowToSteps.includes(step.stepNumber);
                const isOpen = expandedStep === step.stepNumber;
                return (
                  <article
                    key={step.stepNumber}
                    className="bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden"
                  >
                    <div className="p-3.5 flex items-start gap-3">
                      <button
                        type="button"
                        aria-label={`Toggle Step ${step.stepNumber}`}
                        onClick={() => toggleHowToStep(step.stepNumber)}
                        className="mt-0.5 text-[#244238] shrink-0"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-stone-300" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedStep(isOpen ? null : step.stepNumber)}
                        className="flex-1 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3D6857]">
                            Step {step.stepNumber} • {step.pages}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-400">
                            {isOpen ? 'Hide' : 'Details'}
                          </span>
                        </div>
                        <h3
                          className={`text-sm font-bold mt-0.5 leading-snug ${
                            isDone ? 'line-through text-stone-400' : 'text-[#1B332B]'
                          }`}
                        >
                          {step.title}
                        </h3>
                      </button>
                    </div>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-stone-100 bg-[#FCFBF8] space-y-2.5">
                        <p className="text-xs text-stone-700 leading-relaxed">{step.summary}</p>
                        <ul className="space-y-1.5">
                          {step.actionItems.map((item) => (
                            <li
                              key={item}
                              className="text-[11px] text-stone-700 flex items-start gap-2 leading-snug"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#3D6857] mt-1.5 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                        {step.keyContact && (
                          <p className="text-[11px] font-semibold text-[#244238] bg-[#F2F7F4] rounded-xl px-3 py-2 border border-[#DCEBE3]">
                            {step.keyContact}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {step.officialUrl && isSafeExternalUrl(step.officialUrl) && (
                            <a
                              href={step.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#244238] text-white text-[11px] font-bold"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {step.stepNumber === 8 && (
                            <button
                              type="button"
                              onClick={() => navigate('meetings-finder', 'push')}
                              className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 text-[11px] font-bold"
                            >
                              Open Meetings Map
                            </button>
                          )}
                          {step.stepNumber === 9 && (
                            <button
                              type="button"
                              onClick={() => navigate('sponsors-directory', 'push')}
                              className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 text-[11px] font-bold"
                            >
                              Browse Sponsors
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          </>
        ) : (
          <>
            {/* Search & Live Google/Maps Grounding */}
            <section className="space-y-2.5">
              <div className="flex items-center gap-2 bg-white rounded-2xl border border-stone-200 px-3 py-2 shadow-sm">
                <Search className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search food pantries, clinics, jobs, IDs..."
                  className="flex-1 bg-transparent text-xs text-slate-900 placeholder-stone-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={liveSearching}
                  onClick={handleLiveSearch}
                  className="px-2.5 py-1.5 rounded-xl bg-[#244238] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 disabled:opacity-50"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{liveSearching ? 'Checking...' : 'Live Verify'}</span>
                </button>
              </div>

              {/* Categories */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {NASHVILLE_RESOURCE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 border transition ${
                      selectedCategory === cat
                        ? 'bg-[#244238] text-white border-[#244238]'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </section>

            {/* Live Grounded Search + Maps Card */}
            {liveResult && (
              <section className="bg-[#1B332B] text-white rounded-2xl p-4 space-y-2.5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Live Nashville Verification (Search + Maps)
                  </span>
                  <button
                    type="button"
                    onClick={() => setLiveResult(null)}
                    className="text-[11px] text-emerald-200 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-xs text-emerald-50/95 leading-relaxed whitespace-pre-wrap">
                  {liveResult.answer}
                </p>
                {(liveResult.mapsSources.length > 0 || liveResult.webSources.length > 0) && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {liveResult.mapsSources
                      .filter((s) => isSafeExternalUrl(s.uri))
                      .slice(0, 4)
                      .map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-300/40 text-[10px] font-bold text-emerald-100"
                        >
                          <MapPin className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{src.title}</span>
                        </a>
                      ))}
                    {liveResult.webSources
                      .filter((s) => isSafeExternalUrl(s.uri))
                      .slice(0, 3)
                      .map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-[10px] font-semibold text-white"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{src.title}</span>
                        </a>
                      ))}
                  </div>
                )}
              </section>
            )}

            {/* Curated Metro Nashville Directory */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-stone-500 px-1">
                <span className="font-semibold">
                  Showing {filteredResources.length} verified Nashville services
                </span>
                <span>211 Helpline Available</span>
              </div>

              {filteredResources.map((res) => (
                <article
                  key={res.id}
                  className="bg-white rounded-2xl p-3.5 border border-stone-200/90 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#3D6857] bg-[#F2F7F4] px-2 py-0.5 rounded-md">
                        {res.category}
                      </span>
                      <h3 className="text-sm font-bold text-[#1B332B] mt-1 leading-snug">
                        {res.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600">{res.address}</p>
                  {res.notes && (
                    <p className="text-[11px] text-stone-700 bg-stone-50 rounded-xl p-2 border border-stone-100">
                      {res.notes}
                    </p>
                  )}
                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    <a
                      href={`tel:${res.phone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F2F7F4] text-[#244238] text-[11px] font-bold border border-[#DCEBE3]"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{res.phone}</span>
                    </a>
                    {res.website && isSafeExternalUrl(res.website) && (
                      <a
                        href={res.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#244238] text-white text-[11px] font-bold"
                      >
                        <span>Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
};
