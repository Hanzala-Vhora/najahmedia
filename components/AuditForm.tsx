"use client";

import { useState } from "react";

export interface AuditFormData {
  brandName: string;
  instagramHandle: string;
  websiteUrl: string;
  linkedinUrl: string;
}

interface Props {
  onSubmit: (data: AuditFormData) => void;
  isLoading: boolean;
}

export default function AuditForm({ onSubmit, isLoading }: Props) {
  const [form, setForm] = useState<AuditFormData>({
    brandName: "",
    instagramHandle: "",
    websiteUrl: "",
    linkedinUrl: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName || !form.instagramHandle || !form.websiteUrl) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Brand Name */}
      <div>
        <label className="block text-sm font-medium text-stone-300 mb-1.5">
          Brand Name
        </label>
        <input
          name="brandName"
          type="text"
          required
          value={form.brandName}
          onChange={handleChange}
          placeholder="e.g. Acme Corporation"
          className="w-full bg-[#0D0D1A] border border-stone-700 rounded-lg px-4 py-3 text-white placeholder-stone-600 focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] transition"
        />
      </div>

      {/* Instagram Handle */}
      <div>
        <label className="block text-sm font-medium text-stone-300 mb-1.5">
          Instagram Handle
        </label>
        <div className="flex">
          <span className="flex items-center px-3 bg-[#0D0D1A] border border-r-0 border-stone-700 rounded-l-lg text-stone-500 text-sm">
            @
          </span>
          <input
            name="instagramHandle"
            type="text"
            required
            value={form.instagramHandle}
            onChange={handleChange}
            placeholder="handle (no @)"
            className="flex-1 bg-[#0D0D1A] border border-stone-700 rounded-r-lg px-4 py-3 text-white placeholder-stone-600 focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] transition"
          />
        </div>
      </div>

      {/* Website URL */}
      <div>
        <label className="block text-sm font-medium text-stone-300 mb-1.5">
          Website URL
        </label>
        <input
          name="websiteUrl"
          type="url"
          required
          value={form.websiteUrl}
          onChange={handleChange}
          placeholder="https://example.com"
          className="w-full bg-[#0D0D1A] border border-stone-700 rounded-lg px-4 py-3 text-white placeholder-stone-600 focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] transition"
        />
      </div>

      {/* LinkedIn URL (optional) */}
      <div>
        <label className="block text-sm font-medium text-stone-300 mb-1.5">
          LinkedIn URL{" "}
          <span className="text-stone-500 font-normal text-xs">(optional)</span>
        </label>
        <input
          name="linkedinUrl"
          type="url"
          value={form.linkedinUrl}
          onChange={handleChange}
          placeholder="https://linkedin.com/company/..."
          className="w-full bg-[#0D0D1A] border border-stone-700 rounded-lg px-4 py-3 text-white placeholder-stone-600 focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E] transition"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !form.brandName || !form.instagramHandle || !form.websiteUrl}
        className="w-full py-4 bg-[#C8102E] hover:bg-[#a50e27] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-base rounded-lg transition-all duration-200 flex items-center justify-center gap-3"
      >
        {isLoading ? (
          <>
            <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Running Audit...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Run Full Audit
          </>
        )}
      </button>

      {/* What will be generated */}
      <div className="border border-stone-800 rounded-xl p-5 mt-4">
        <p className="text-xs uppercase tracking-widest text-stone-500 mb-4">
          What gets generated
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-3 bg-[#0D0D1A] rounded-lg">
            <span className="text-2xl mt-0.5">📄</span>
            <div>
              <p className="text-sm font-semibold text-stone-200">Brand Audit Report</p>
              <p className="text-xs text-stone-500 mt-0.5">
                Branded Word document with 10 sections: brand voice, consistency scores,
                wins, opportunities & 30-day action plan
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-[#0D0D1A] rounded-lg">
            <span className="text-2xl mt-0.5">📊</span>
            <div>
              <p className="text-sm font-semibold text-stone-200">Instagram Data Workbook</p>
              <p className="text-xs text-stone-500 mt-0.5">
                Excel file with 6 sheets: all posts, content analysis, hashtag rankings,
                top posts & reel breakdown
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
