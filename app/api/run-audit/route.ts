import { NextRequest } from "next/server";
import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";
import { scrapeInstagramPosts } from "@/lib/scrapers/instagram";
import { scrapeInstagramProfile } from "@/lib/scrapers/profile";
import { scrapeWebsite } from "@/lib/scrapers/website";
import { scrapeLinkedIn } from "@/lib/scrapers/linkedin";
import { runBrandAnalysis } from "@/lib/ai/analysis";
import { generateDocument } from "@/lib/generators/document";
import { generateExcel } from "@/lib/generators/excel";

export const maxDuration = 300; // 5 min Vercel timeout

function encode(data: object): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { brandName, instagramHandle, websiteUrl, linkedinUrl } = body;

  if (!brandName || !instagramHandle || !websiteUrl) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
    });
  }

  const sessionId = randomUUID();
  const tmpDir = "/tmp";

  const stream = new ReadableStream({
    async start(controller) {
      const send = (stage: number, status: "running" | "complete" | "error", message: string, extra?: object) => {
        try {
          controller.enqueue(
            encode({ stage, status, message, sessionId, ...extra })
          );
        } catch {
          // client disconnected
        }
      };

      try {
        // ── STAGE 1: Instagram Posts ──────────────────────────────────────────
        send(1, "running", "Scraping Instagram posts...");
        let posts;
        try {
          posts = await scrapeInstagramPosts(instagramHandle);
          send(1, "complete", `Found ${posts.length} posts`);
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : "Instagram scraping failed";
          send(1, "error", msg);
          controller.close();
          return;
        }

        // ── STAGE 2: Instagram Profile ────────────────────────────────────────
        send(2, "running", "Pulling Instagram profile & bio...");
        let profile;
        try {
          profile = await scrapeInstagramProfile(instagramHandle);
          send(2, "complete", `Profile loaded for ${profile.fullName || instagramHandle}`);
        } catch (err) {
          console.error("[stage2] Profile scrape error:", err);
          // Fallback profile from posts data
          profile = {
            fullName: posts[0]?.ownerFullName || instagramHandle,
            biography: "",
            followersCount: 0,
            followsCount: 0,
            postsCount: posts.length,
            verified: false,
            highlightReelCount: 0,
            externalUrls: [],
            username: instagramHandle,
          };
          send(2, "complete", "Profile loaded (fallback from post data)");
        }

        // ── STAGE 3: Website ──────────────────────────────────────────────────
        send(3, "running", "Analysing website content...");
        let website;
        try {
          website = await scrapeWebsite(websiteUrl);
          if (website.available) {
            send(3, "complete", `Website analysed: ${website.title}`);
          } else {
            send(3, "complete", "Website scraped (limited content available)");
          }
        } catch (err) {
          console.error("[stage3] Website error:", err);
          website = { markdown: "", title: "", url: websiteUrl, available: false };
          send(3, "complete", "Website analysis skipped — continuing without it");
        }

        // ── STAGE 4: LinkedIn (optional) ──────────────────────────────────────
        let linkedin = null;
        if (linkedinUrl && linkedinUrl.trim()) {
          send(4, "running", "Scanning LinkedIn profile...");
          try {
            linkedin = await scrapeLinkedIn(linkedinUrl.trim());
            if (linkedin.available) {
              send(4, "complete", `LinkedIn loaded: ${linkedin.name}`);
            } else {
              send(4, "complete", "LinkedIn profile unavailable — continuing");
            }
          } catch (err) {
            console.error("[stage4] LinkedIn error:", err);
            send(4, "complete", "LinkedIn scan skipped — continuing without it");
          }
        } else {
          send(4, "complete", "LinkedIn not provided — skipping");
        }

        // ── STAGE 5: AI Analysis ──────────────────────────────────────────────
        send(5, "running", "Building brand intelligence with AI...");
        let analysis;
        try {
          analysis = await runBrandAnalysis(
            brandName,
            instagramHandle,
            posts,
            profile,
            website,
            linkedin
          );
          send(5, "complete", "Brand intelligence report ready");
        } catch (err) {
          console.error("[stage5] AI error:", err);
          const msg =
            err instanceof Error
              ? err.message
              : "AI analysis failed";
          send(5, "error", `AI analysis failed: ${msg}`);
          controller.close();
          return;
        }

        // ── STAGE 6: Generate .docx ───────────────────────────────────────────
        send(6, "running", "Generating brand audit report (.docx)...");
        const docxPath = path.join(tmpDir, `${sessionId}_audit.docx`);
        try {
          await generateDocument(
            docxPath,
            brandName,
            instagramHandle,
            websiteUrl,
            linkedinUrl || undefined,
            posts,
            profile,
            website,
            linkedin,
            analysis
          );
          send(6, "complete", "Audit report generated");
        } catch (err) {
          console.error("[stage6] docx error:", err);
          send(6, "error", "Failed to generate Word document");
          controller.close();
          return;
        }

        // ── STAGE 7: Generate .xlsx ───────────────────────────────────────────
        send(7, "running", "Compiling Instagram data workbook (.xlsx)...");
        const xlsxPath = path.join(tmpDir, `${sessionId}_analysis.xlsx`);
        try {
          await generateExcel(xlsxPath, brandName, instagramHandle, posts, profile);
          send(7, "complete", "Excel workbook compiled");
        } catch (err) {
          console.error("[stage7] xlsx error:", err);
          send(7, "error", "Failed to generate Excel workbook");
          controller.close();
          return;
        }

        // ── DONE ──────────────────────────────────────────────────────────────
        send(8, "complete", "All done! Your files are ready to download.", {
          files: {
            docx: `${sessionId}_docx`,
            xlsx: `${sessionId}_xlsx`,
          },
          brandName,
          instagramHandle,
        });

        // Schedule file cleanup after 1 hour
        setTimeout(() => {
          try {
            if (fs.existsSync(docxPath)) fs.unlinkSync(docxPath);
            if (fs.existsSync(xlsxPath)) fs.unlinkSync(xlsxPath);
            console.log(`[cleanup] Deleted session files for ${sessionId}`);
          } catch {}
        }, 60 * 60 * 1000);
      } catch (err) {
        console.error("[run-audit] Unhandled error:", err);
        try {
          controller.enqueue(
            encode({
              stage: 0,
              status: "error",
              message: err instanceof Error ? err.message : "Unexpected error",
            })
          );
        } catch {}
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
