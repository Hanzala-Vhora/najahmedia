"use client";

interface StageEvent {
  stage: number;
  status: "running" | "complete" | "error";
  message: string;
  sessionId?: string;
  files?: { docx: string; xlsx: string };
  brandName?: string;
  instagramHandle?: string;
}

interface Props {
  events: StageEvent[];
}

const STAGE_LABELS: Record<number, string> = {
  1: "Scraping Instagram Posts",
  2: "Pulling Instagram Profile & Bio",
  3: "Analysing Website",
  4: "Scanning LinkedIn",
  5: "Building Brand Intelligence",
  6: "Generating Audit Report",
  7: "Compiling Excel Workbook",
  8: "Complete",
};

const STAGE_ICONS: Record<number, string> = {
  1: "📸",
  2: "👤",
  3: "🌐",
  4: "💼",
  5: "🧠",
  6: "📄",
  7: "📊",
  8: "✅",
};

export default function AuditProgress({ events }: Props) {
  // Build a map of the latest status per stage
  const stageMap = new Map<number, StageEvent>();
  for (const ev of events) {
    stageMap.set(ev.stage, ev);
  }

  const stages = [1, 2, 3, 4, 5, 6, 7];
  const latestEvent = events[events.length - 1];
  const isDone = latestEvent?.stage === 8 && latestEvent?.status === "complete";
  const hasError = events.some((e) => e.status === "error");

  return (
    <div className="space-y-3">
      {/* Progress header */}
      <div className="flex items-center gap-2 mb-6">
        {!isDone && !hasError && (
          <span className="inline-block w-4 h-4 border-2 border-[#C8102E] border-t-transparent rounded-full animate-spin" />
        )}
        {isDone && <span className="text-green-400 text-xl">✓</span>}
        {hasError && !isDone && <span className="text-red-400 text-xl">✗</span>}
        <span className="text-sm text-stone-300 font-medium">
          {isDone
            ? "Audit complete — files ready for download"
            : hasError
            ? "Audit encountered an error"
            : "Running audit..."}
        </span>
      </div>

      {/* Stage list */}
      <div className="space-y-2">
        {stages.map((stageNum) => {
          const ev = stageMap.get(stageNum);
          const label = STAGE_LABELS[stageNum];
          const icon = STAGE_ICONS[stageNum];

          const isRunning = ev?.status === "running";
          const isComplete = ev?.status === "complete";
          const isError = ev?.status === "error";
          const isPending = !ev;

          return (
            <div
              key={stageNum}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                isRunning
                  ? "border-[#C8102E]/50 bg-[#C8102E]/5"
                  : isComplete
                  ? "border-green-800/40 bg-green-950/20"
                  : isError
                  ? "border-red-800/40 bg-red-950/20"
                  : "border-stone-800/50 bg-transparent opacity-40"
              }`}
            >
              {/* Status indicator */}
              <div className="flex-shrink-0 w-5 h-5 mt-0.5 flex items-center justify-center">
                {isRunning && (
                  <span className="w-4 h-4 border-2 border-[#C8102E] border-t-transparent rounded-full animate-spin inline-block" />
                )}
                {isComplete && (
                  <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {isError && (
                  <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                {isPending && (
                  <span className="w-3 h-3 rounded-full border border-stone-600 inline-block" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{icon}</span>
                  <span
                    className={`text-sm font-medium ${
                      isComplete
                        ? "text-green-400"
                        : isRunning
                        ? "text-white"
                        : isError
                        ? "text-red-400"
                        : "text-stone-600"
                    }`}
                  >
                    Stage {stageNum} — {label}
                  </span>
                </div>
                {ev?.message && (
                  <p
                    className={`text-xs mt-0.5 ${
                      isError ? "text-red-400" : "text-stone-400"
                    }`}
                  >
                    {ev.message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Terminal log */}
      {events.length > 0 && (
        <div className="mt-4 bg-[#0A0A14] border border-stone-800 rounded-lg p-4 font-mono text-xs max-h-40 overflow-y-auto">
          {events.map((ev, i) => (
            <div key={i} className={`leading-relaxed ${ev.status === "error" ? "text-red-400" : "text-stone-400"}`}>
              <span className="text-stone-600 mr-2">
                [{String(ev.stage).padStart(2, "0")}]
              </span>
              <span
                className={
                  ev.status === "complete"
                    ? "text-green-400"
                    : ev.status === "running"
                    ? "text-[#C8102E]"
                    : "text-red-400"
                }
              >
                {ev.status.toUpperCase()}
              </span>
              <span className="ml-2">{ev.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
