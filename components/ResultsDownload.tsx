"use client";

interface Props {
  docxFile: string;
  xlsxFile: string;
  brandName: string;
  instagramHandle: string;
}

export default function ResultsDownload({
  docxFile,
  xlsxFile,
  brandName,
  instagramHandle,
}: Props) {
  const docxUrl = `/api/download?file=${docxFile}`;
  const xlsxUrl = `/api/download?file=${xlsxFile}`;

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🎉</div>
        <h3 className="text-lg font-semibold text-white">
          Audit Complete for {brandName}
        </h3>
        <p className="text-sm text-stone-400 mt-1">
          @{instagramHandle} — Your files are ready
        </p>
      </div>

      <a
        href={docxUrl}
        download
        className="flex items-center gap-4 p-4 bg-[#0D0D1A] border border-stone-700 hover:border-[#C8102E]/60 hover:bg-[#C8102E]/5 rounded-xl transition-all group"
      >
        <div className="flex-shrink-0 w-12 h-12 bg-blue-900/30 rounded-lg flex items-center justify-center text-2xl">
          📄
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white group-hover:text-[#C8102E] transition-colors">
            Brand Audit Report
          </p>
          <p className="text-xs text-stone-500 mt-0.5">
            najah-brand-audit.docx — 10-section Word document
          </p>
        </div>
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-stone-500 group-hover:text-[#C8102E] transition-colors"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
        </div>
      </a>

      <a
        href={xlsxUrl}
        download
        className="flex items-center gap-4 p-4 bg-[#0D0D1A] border border-stone-700 hover:border-[#C8102E]/60 hover:bg-[#C8102E]/5 rounded-xl transition-all group"
      >
        <div className="flex-shrink-0 w-12 h-12 bg-green-900/30 rounded-lg flex items-center justify-center text-2xl">
          📊
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white group-hover:text-[#C8102E] transition-colors">
            Instagram Data Workbook
          </p>
          <p className="text-xs text-stone-500 mt-0.5">
            najah-instagram-analysis.xlsx — 6-sheet Excel workbook
          </p>
        </div>
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-stone-500 group-hover:text-[#C8102E] transition-colors"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
        </div>
      </a>

      <p className="text-xs text-stone-600 text-center mt-4">
        Files are available for 1 hour. Download now to save them.
      </p>
    </div>
  );
}
