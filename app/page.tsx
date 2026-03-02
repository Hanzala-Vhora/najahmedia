"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import AuditForm, { AuditFormData } from "@/components/AuditForm";
import AuditProgress from "@/components/AuditProgress";
import ResultsDownload from "@/components/ResultsDownload";

interface StageEvent {
  stage: number;
  status: "running" | "complete" | "error";
  message: string;
  sessionId?: string;
  files?: { docx: string; xlsx: string };
  brandName?: string;
  instagramHandle?: string;
}

type AppState = "form" | "running" | "done" | "error";

export default function HomePage() {
  const router = useRouter();
  const [appState, setAppState] = useState<AppState>("form");
  const [events, setEvents] = useState<StageEvent[]>([]);
  const [results, setResults] = useState<{
    docxFile: string;
    xlsxFile: string;
    brandName: string;
    instagramHandle: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  // Auth check
  useEffect(() => {
    const authed = sessionStorage.getItem("najah_authed");
    if (!authed) {
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("najah_authed");
    router.replace("/login");
  };

  const handleSubmit = async (data: AuditFormData) => {
    setAppState("running");
    setEvents([]);
    setResults(null);
    setErrorMsg("");

    abortRef.current = new AbortController();

    try {
      const response = await fetch("/api/run-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: abortRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to start audit");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data: ")) continue;
          try {
            const ev: StageEvent = JSON.parse(line.slice(6));
            setEvents((prev) => [...prev, ev]);

            if (ev.stage === 8 && ev.status === "complete" && ev.files) {
              setResults({
                docxFile: ev.files.docx,
                xlsxFile: ev.files.xlsx,
                brandName: ev.brandName || data.brandName,
                instagramHandle: ev.instagramHandle || data.instagramHandle,
              });
              setAppState("done");
            }

            if (ev.status === "error") {
              setErrorMsg(ev.message);
              setAppState("error");
            }
          } catch {
            // bad JSON chunk, skip
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setErrorMsg(err instanceof Error ? err.message : "Connection failed");
      setAppState("error");
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setAppState("form");
    setEvents([]);
    setResults(null);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-[#0D0D1A]">
      {/* Nav */}
      <nav className="border-b border-stone-800 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#C8102E] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <div>
              <span className="text-white font-semibold text-sm">Najah Media</span>
              <span className="text-stone-600 text-xs ml-2">Audit Engine</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {appState !== "form" && (
              <button
                onClick={handleReset}
                className="text-xs text-stone-400 hover:text-white transition"
              >
                ← New Audit
              </button>
            )}
            <button
              onClick={handleLogout}
              className="text-xs text-stone-600 hover:text-stone-400 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-2xl mx-auto px-6 py-12">
        {/* Header — show only on form */}
        {appState === "form" && (
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 bg-[#C8102E]/10 border border-[#C8102E]/20 rounded-full px-3 py-1 mb-4">
              <span className="w-1.5 h-1.5 bg-[#C8102E] rounded-full animate-pulse" />
              <span className="text-xs text-[#C8102E] font-medium">Internal Tool</span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Brand Audit Engine
            </h1>
            <p className="text-stone-400 mt-2 text-sm leading-relaxed">
              Enter a brand&apos;s details below and we&apos;ll automatically generate a full
              digital presence audit — a branded Word report and an Excel data workbook,
              powered by live Instagram data and AI brand analysis.
            </p>
          </div>
        )}

        {/* Panel */}
        <div className="bg-[#12121F] border border-stone-800 rounded-2xl p-8">
          {appState === "form" && (
            <AuditForm onSubmit={handleSubmit} isLoading={false} />
          )}

          {(appState === "running" || appState === "error") && (
            <div>
              <h2 className="text-base font-semibold text-white mb-6">
                Audit Progress
              </h2>
              <AuditProgress events={events} />
              {appState === "error" && errorMsg && (
                <div className="mt-4 p-4 bg-red-950/30 border border-red-800/40 rounded-lg">
                  <p className="text-sm text-red-400">{errorMsg}</p>
                  <button
                    onClick={handleReset}
                    className="mt-3 text-xs text-stone-400 hover:text-white transition underline"
                  >
                    Start a new audit
                  </button>
                </div>
              )}
            </div>
          )}

          {appState === "done" && results && (
            <ResultsDownload
              docxFile={results.docxFile}
              xlsxFile={results.xlsxFile}
              brandName={results.brandName}
              instagramHandle={results.instagramHandle}
            />
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-stone-700 mt-8">
          Najah Media — Internal Use Only
        </p>
      </main>
    </div>
  );
}
