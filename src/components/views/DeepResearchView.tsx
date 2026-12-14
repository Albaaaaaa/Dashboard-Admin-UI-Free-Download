import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Globe,
  History,
  Loader2,
  Play,
  Send,
  Sparkles,
} from 'lucide-react';
import type { ResearchSessionRecord } from '../../types/dashboard';
import type {
  ParsedResearchInteraction,
  ResearchImage,
  ResearchSource,
  ResearchTraceItem,
} from '../../utils/researchParser';

interface DeepResearchViewProps {
  history: ResearchSessionRecord[];
  onSaveHistory: (record: ResearchSessionRecord) => void;
}

const PRESET_PROMPTS = [
  'Analyze 2026 B2B SaaS project management pricing models, seat tiers, and enterprise adoption drivers. Include a comparison table.',
  'Research best practices for reducing mobile app onboarding drop-off in digital health applications with recent benchmark metrics.',
  'Compare webhook reliability architectures and idempotency patterns for high-throughput CRM integrations.',
];

function renderSimpleMarkdown(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2.5 text-[13.5px] leading-relaxed text-slate-700">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="text-sm font-bold text-slate-900 pt-2">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={i} className="text-base font-bold text-slate-900 pt-3">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={i} className="text-lg font-bold text-slate-900 pt-2">
              {trimmed.slice(2)}
            </h2>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-2">
              <span className="text-[#0F766E] mt-1.5 text-[10px]">●</span>
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{trimmed}</p>;
      })}
    </div>
  );
}

export function DeepResearchView({ history, onSaveHistory }: DeepResearchViewProps) {
  const [prompt, setPrompt] = useState('');
  const [collaborativePlanning, setCollaborativePlanning] = useState(true);
  const [includeCharts, setIncludeCharts] = useState(true);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'planning' | 'awaiting_approval' | 'running' | 'completed' | 'failed'>('idle');
  const [reportText, setReportText] = useState('');
  const [images, setImages] = useState<ResearchImage[]>([]);
  const [trace, setTrace] = useState<ResearchTraceItem[]>([]);
  const [sources, setSources] = useState<ResearchSource[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [planFeedback, setPlanFeedback] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUps, setFollowUps] = useState<{ question: string; answer: string }[]>([]);
  const [followUpLoading, setFollowUpLoading] = useState(false);

  const activePromptRef = useRef('');
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

  const beginPolling = (interactionId: string, isPlanPhase: boolean) => {
    stopPolling();
    const pollOnce = async () => {
      try {
        const res = await fetch(`/api/research/${encodeURIComponent(interactionId)}`);
        const data = (await res.json()) as ParsedResearchInteraction & { error?: string };

        if (!res.ok) {
          stopPolling();
          setPhase('failed');
          setErrorMessage(data.error || 'Failed to poll research status.');
          return;
        }

        setTrace(data.trace ?? []);
        setSources(data.sources ?? []);
        if (data.images?.length) setImages(data.images);
        if (data.fullText) setReportText(data.fullText);

        if (data.status === 'completed') {
          stopPolling();
          if (isPlanPhase) {
            setPhase('awaiting_approval');
          } else {
            setPhase('completed');
            onSaveHistory({
              id: interactionId,
              prompt: activePromptRef.current,
              createdAt: new Date().toLocaleString(),
              status: 'completed',
              mode: collaborativePlanning ? 'plan' : 'direct',
              reportText: data.fullText,
              sources: data.sources ?? [],
              followUps: [],
            });
          }
        } else if (data.status === 'failed') {
          stopPolling();
          setPhase('failed');
          setErrorMessage(data.error || 'Deep Research interaction failed.');
        }
      } catch (err) {
        stopPolling();
        setPhase('failed');
        setErrorMessage(
          err instanceof Error ? err.message : 'Network error while polling research status.'
        );
      }
    };

    void pollOnce();
    pollTimerRef.current = window.setInterval(() => {
      void pollOnce();
    }, 4500);
  };

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setErrorMessage('Enter a research topic or question to start.');
      return;
    }

    stopPolling();
    setErrorMessage(null);
    setReportText('');
    setImages([]);
    setTrace([]);
    setSources([]);
    setFollowUps([]);
    activePromptRef.current = prompt.trim();
    setPhase(collaborativePlanning ? 'planning' : 'running');

    try {
      const res = await fetch('/api/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          collaborativePlanning,
          includeCharts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPhase('failed');
        setErrorMessage(data.error || 'Unable to start Deep Research.');
        return;
      }

      setActiveId(data.id);
      beginPolling(data.id, Boolean(collaborativePlanning));
    } catch (err) {
      setPhase('failed');
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to connect to Deep Research server.'
      );
    }
  };

  const handlePlanContinue = async (approvePlan: boolean) => {
    if (!activeId) return;
    if (!approvePlan && !planFeedback.trim()) {
      setErrorMessage('Enter adjustments to refine the research plan.');
      return;
    }

    stopPolling();
    setErrorMessage(null);
    setPhase(approvePlan ? 'running' : 'planning');

    try {
      const res = await fetch('/api/research/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: activeId,
          prompt: approvePlan ? 'Plan looks good. Execute the complete research report.' : planFeedback.trim(),
          approvePlan,
          includeCharts,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPhase('failed');
        setErrorMessage(data.error || 'Unable to continue research workflow.');
        return;
      }

      // Dynamic thread handoff: always switch polling to the newly created child interaction ID
      setActiveId(data.id);
      setPlanFeedback('');
      beginPolling(data.id, !approvePlan);
    } catch (err) {
      setPhase('failed');
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to continue research session.'
      );
    }
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId || !followUpInput.trim()) return;
    setFollowUpLoading(true);
    setErrorMessage(null);
    const question = followUpInput.trim();

    try {
      const res = await fetch('/api/research/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: activeId,
          prompt: question,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Follow-up request failed.');
      } else {
        setFollowUps((prev) => [...prev, { question, answer: data.answer || '' }]);
        setActiveId(data.id || activeId);
        setFollowUpInput('');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Network error on follow-up.');
    } finally {
      setFollowUpLoading(false);
    }
  };

  const handleLoadHistory = (record: ResearchSessionRecord) => {
    stopPolling();
    setActiveId(record.id);
    setPrompt(record.prompt);
    setReportText(record.reportText);
    setSources(record.sources);
    setFollowUps(record.followUps);
    setTrace([]);
    setImages([]);
    setErrorMessage(null);
    setPhase('completed');
  };

  const isBusy = phase === 'planning' || phase === 'running';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Deep Research</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Run autonomous multi-step web research, review plans before execution, and inspect cited findings.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Main Composer & Report */}
        <div className="xl:col-span-8 space-y-5">
          <form
            onSubmit={handleStartResearch}
            className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-4"
          >
            <div>
              <label
                htmlFor="research-prompt"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Research Topic or Strategic Brief
              </label>
              <textarea
                id="research-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ask a complex market, technical, or competitive research question..."
                className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-[#0F766E] focus:outline-none text-sm text-slate-900 resize-none"
              />
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPrompt(preset);
                    setErrorMessage(null);
                  }}
                  className="text-left px-3 py-1.5 rounded-xl bg-[#F7F7F5] hover:bg-[#E7EFFD] text-[11.5px] font-medium text-slate-700 transition-colors cursor-pointer max-w-full truncate"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={collaborativePlanning}
                    onChange={(e) => setCollaborativePlanning(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F766E]"
                  />
                  <span>Review research plan first</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeCharts}
                    onChange={(e) => setIncludeCharts(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F766E]"
                  />
                  <span>Generate visual charts</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-xs"
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{phase === 'planning' ? 'Drafting Plan...' : 'Researching...'}</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-3.5 h-3.5" />
                    <span>Run Deep Research</span>
                  </>
                )}
              </button>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Deep Research Request Error</div>
                  <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}
          </form>

          {/* Live Progress & Proof of Work */}
          {(isBusy || trace.length > 0) && (
            <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 text-[#0F766E] animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                  <span>
                    {phase === 'planning'
                      ? 'Building Research Plan'
                      : phase === 'running'
                        ? 'Live Research Activity'
                        : 'Execution Steps'}
                  </span>
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {trace.length} steps captured
                </span>
              </div>

              {trace.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  Waiting for agent reasoning and search queries...
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {trace.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F7F7F5] border border-slate-100 text-xs"
                    >
                      {item.kind === 'search' ? (
                        <Globe className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      ) : item.kind === 'code' ? (
                        <Code2 className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800">{item.title}</div>
                        {item.detail && (
                          <p className="text-slate-500 mt-0.5 break-words">{item.detail}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Collaborative Plan Approval Controls */}
          {phase === 'awaiting_approval' && reportText && (
            <div className="bg-white rounded-2xl border-2 border-[#0F766E]/30 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Proposed Research Plan</h2>
                <span className="text-xs font-semibold text-[#0F766E]">Awaiting Approval</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-slate-100">
                {renderSimpleMarkdown(reportText)}
              </div>

              <div className="space-y-2.5">
                <label
                  htmlFor="plan-feedback"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Optional Plan Adjustments
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="plan-feedback"
                    type="text"
                    value={planFeedback}
                    onChange={(e) => setPlanFeedback(e.target.value)}
                    placeholder="e.g., Focus more on enterprise pricing benchmarks..."
                    className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-xs focus:border-[#0F766E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handlePlanContinue(false)}
                    className="px-3.5 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    Refine Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => void handlePlanContinue(true)}
                    className="px-4 h-10 rounded-xl bg-[#0F766E] hover:bg-[#0D5E58] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Approve & Execute</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Completed Report Output */}
          {phase === 'completed' && reportText && (
            <div className="bg-white rounded-2xl border border-[#E6E6E2] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0F766E]" />
                  <span>Synthesized Research Report</span>
                </h2>
                <span className="text-xs font-semibold text-emerald-600">Completed</span>
              </div>

              {renderSimpleMarkdown(reportText)}

              {images.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {images.map((img, idx) => (
                    <figure
                      key={idx}
                      className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={`data:${img.mimeType};base64,${img.data}`}
                        alt={`Research visual chart ${idx + 1}`}
                        className="w-full h-auto object-contain"
                      />
                    </figure>
                  ))}
                </div>
              )}

              {/* Follow-up Q&A */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Ask a Follow-up Question</h3>

                {followUps.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#F7F7F5] space-y-2">
                    <div className="text-xs font-bold text-slate-900">{item.question}</div>
                    {renderSimpleMarkdown(item.answer)}
                  </div>
                ))}

                <form onSubmit={handleFollowUp} className="flex gap-2">
                  <input
                    type="text"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder="Ask for deeper analysis on any section..."
                    aria-label="Follow-up question"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-xs focus:border-[#0F766E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={followUpLoading || !followUpInput.trim()}
                    className="px-4 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {followUpLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Ask</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Citations & Saved History */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>Cited Sources</span>
              <span className="text-xs font-medium text-slate-400 tabular-nums">
                {sources.length}
              </span>
            </h2>

            {sources.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Verified web citations from your active Deep Research session will appear here.
              </p>
            ) : (
              <ul className="space-y-2 max-h-72 overflow-y-auto">
                {sources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-[#F7F7F5] hover:bg-[#E9F5F3] transition-colors text-xs"
                    >
                      <span className="font-medium text-slate-800 line-clamp-2">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#E6E6E2] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-[#0F766E]" />
              <span>Saved Research History</span>
            </h2>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500">
                Completed reports are saved automatically to your workspace history.
              </p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLoadHistory(item)}
                    className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-[#0F766E]/40 hover:bg-[#F3FAF8] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-slate-900 line-clamp-2">
                      {item.prompt}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                      <span>{item.createdAt}</span>
                      <span className="tabular-nums">{item.sources.length} sources</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
