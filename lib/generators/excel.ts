import ExcelJS from "exceljs";
import * as fs from "fs";
import { InstagramPost } from "@/lib/scrapers/instagram";
import { InstagramProfile } from "@/lib/scrapers/profile";

const DARK_BG = "1A1A2E";
const GOLD = "F5A623";
const WHITE = "FFFFFF";
const REEL_GREEN = "E8F5E9";
const CAROUSEL_BLUE = "E3F2FD";
const STATIC_YELLOW = "FFF8E1";
const ALT_LIGHT = "F5F1EB";
const HEADER_FONT = "Arial";

function darkHeader(cell: ExcelJS.Cell, text: string) {
  cell.value = text;
  cell.font = { name: HEADER_FONT, bold: true, color: { argb: "FF" + WHITE }, size: 11 };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };
  cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  cell.border = {
    top: { style: "thin", color: { argb: "FF2A2A3E" } },
    bottom: { style: "thin", color: { argb: "FF2A2A3E" } },
    left: { style: "thin", color: { argb: "FF2A2A3E" } },
    right: { style: "thin", color: { argb: "FF2A2A3E" } },
  };
}

function goldTotal(cell: ExcelJS.Cell, value: ExcelJS.CellValue) {
  cell.value = value;
  cell.font = { name: HEADER_FONT, bold: true, color: { argb: "FF" + GOLD }, size: 11 };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };
  cell.alignment = { vertical: "middle", horizontal: "center" };
}

function rowBg(row: ExcelJS.Row, colorArgb: string) {
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + colorArgb } };
    cell.alignment = { vertical: "middle", wrapText: false };
    if (!cell.font) cell.font = { name: HEADER_FONT, size: 10 };
    else cell.font = { ...cell.font, name: HEADER_FONT, size: 10 };
  });
}

function contentTypeBg(contentType: string): string {
  if (contentType === "Reel") return REEL_GREEN;
  if (contentType === "Carousel") return CAROUSEL_BLUE;
  return STATIC_YELLOW;
}

function truncate(str: string, max: number): string {
  if (!str) return "";
  return str.length > max ? str.substring(0, max) + "..." : str;
}

export async function generateExcel(
  outputPath: string,
  brandName: string,
  handle: string,
  posts: InstagramPost[],
  profile: InstagramProfile
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Najah Media";
  wb.created = new Date();

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 1 — Profile Overview
  // ──────────────────────────────────────────────────────────────────────────
  const s1 = wb.addWorksheet("📋 Profile Overview");
  s1.columns = [
    { key: "a", width: 28 },
    { key: "b", width: 50 },
  ];

  // Title
  const titleRow = s1.addRow(["BRAND PROFILE — " + brandName.toUpperCase(), ""]);
  s1.mergeCells(titleRow.number, 1, titleRow.number, 2);
  const titleCell = s1.getCell(titleRow.number, 1);
  titleCell.value = "BRAND PROFILE — " + brandName.toUpperCase();
  titleCell.font = { name: HEADER_FONT, bold: true, size: 14, color: { argb: "FF" + GOLD } };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  titleRow.height = 30;

  s1.addRow([]);

  const kpis = [
    ["Followers", profile.followersCount.toLocaleString()],
    ["Following", profile.followsCount.toLocaleString()],
    ["Total Posts", profile.postsCount.toLocaleString()],
    ["Highlights", profile.highlightReelCount.toString()],
    ["Verified", profile.verified ? "Yes" : "No"],
    ["Handle", "@" + (profile.username || handle)],
    ["Full Name", profile.fullName],
  ];

  for (const [label, val] of kpis) {
    const r = s1.addRow([label, val]);
    r.getCell(1).font = { name: HEADER_FONT, bold: true, size: 11, color: { argb: "FF" + WHITE } };
    r.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };
    r.getCell(2).font = { name: HEADER_FONT, size: 11 };
    r.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF5F1EB" } };
    r.height = 20;
  }

  s1.addRow([]);
  const bioHdr = s1.addRow(["BIO", ""]);
  bioHdr.getCell(1).font = { name: HEADER_FONT, bold: true, size: 11, color: { argb: "FF" + WHITE } };
  bioHdr.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };

  const bioRow = s1.addRow(["", profile.biography]);
  bioRow.getCell(2).alignment = { wrapText: true };
  bioRow.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF5F1EB" } };
  s1.mergeCells(bioRow.number, 1, bioRow.number, 2);
  s1.getCell(bioRow.number, 1).value = profile.biography;
  s1.getCell(bioRow.number, 1).alignment = { wrapText: true };
  s1.getCell(bioRow.number, 1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF5F1EB" } };
  bioRow.height = 80;

  s1.addRow([]);
  if (profile.externalUrls.length > 0) {
    const linkHdr = s1.addRow(["BIO LINKS", ""]);
    linkHdr.getCell(1).font = { name: HEADER_FONT, bold: true, size: 11, color: { argb: "FF" + WHITE } };
    linkHdr.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + DARK_BG } };
    for (const url of profile.externalUrls) {
      const r = s1.addRow(["", url]);
      r.getCell(2).font = { color: { argb: "FF0563C1" }, underline: true };
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 2 — All Posts
  // ──────────────────────────────────────────────────────────────────────────
  const s2 = wb.addWorksheet("📊 All Posts");
  s2.columns = [
    { key: "num", width: 5 },
    { key: "date", width: 14 },
    { key: "type", width: 14 },
    { key: "caption", width: 42 },
    { key: "hashtags", width: 30 },
    { key: "likes", width: 10 },
    { key: "comments", width: 12 },
    { key: "engagement", width: 14 },
    { key: "engRate", width: 12 },
    { key: "slides", width: 9 },
    { key: "account", width: 16 },
    { key: "url", width: 44 },
  ];

  const s2Headers = [
    "#", "Date", "Content Type", "Caption", "Hashtags",
    "Likes", "Comments", "Engagement", "Eng Rate %", "Slides", "Account", "Post URL",
  ];
  const s2HdrRow = s2.addRow(s2Headers);
  s2HdrRow.height = 22;
  s2HdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  const firstDataRow = s2.rowCount + 1;

  posts.forEach((post, idx) => {
    const rowNum = s2.rowCount + 1;
    const r = s2.addRow({
      num: idx + 1,
      date: post.timestamp
        ? new Date(post.timestamp).toLocaleDateString("en-GB")
        : "",
      type: post.contentType,
      caption: truncate(post.caption, 90),
      hashtags: post.hashtags.slice(0, 5).join(" "),
      likes: post.likesCount,
      comments: post.commentsCount,
      engagement: {
        formula: `F${rowNum}+G${rowNum}`,
      },
      engRate: {
        formula: `IF(F${rowNum}+G${rowNum}>0,(F${rowNum}+G${rowNum})/${profile.followersCount}*100,0)`,
      },
      slides: post.slidesCount || "",
      account: post.ownerUsername || handle,
      url: post.url,
    });
    r.height = 18;
    rowBg(r, contentTypeBg(post.contentType));

    // Format numbers
    r.getCell("likes").numFmt = "#,##0";
    r.getCell("comments").numFmt = "#,##0";
    r.getCell("engagement").numFmt = "#,##0";
    r.getCell("engRate").numFmt = "0.00";
  });

  const lastDataRow = s2.rowCount;

  // Totals row
  if (posts.length > 0) {
    const totals = s2.addRow({
      num: "TOTAL",
      date: "",
      type: `${posts.length} posts`,
      caption: "",
      hashtags: "",
      likes: { formula: `SUM(F${firstDataRow}:F${lastDataRow})` },
      comments: { formula: `SUM(G${firstDataRow}:G${lastDataRow})` },
      engagement: { formula: `SUM(H${firstDataRow}:H${lastDataRow})` },
      engRate: { formula: `AVERAGE(I${firstDataRow}:I${lastDataRow})` },
      slides: "",
      account: "",
      url: "",
    });
    totals.height = 20;
    totals.eachCell({ includeEmpty: true }, (cell) => {
      goldTotal(cell, cell.value);
    });
  }

  // Legend
  s2.addRow([]);
  const legend = s2.addRow(["LEGEND:", "Green = Reel", "Blue = Carousel", "Yellow = Static / Image"]);
  legend.getCell(1).font = { bold: true };

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 3 — Content Type Analysis
  // ──────────────────────────────────────────────────────────────────────────
  const s3 = wb.addWorksheet("🎯 Content Type Analysis");
  s3.columns = [
    { key: "type", width: 18 },
    { key: "count", width: 10 },
    { key: "pct", width: 14 },
    { key: "totalLikes", width: 14 },
    { key: "totalComments", width: 16 },
    { key: "avgLikes", width: 12 },
    { key: "avgEngRate", width: 14 },
  ];

  const s3HdrRow = s3.addRow([
    "Content Type", "Count", "% of Posts", "Total Likes",
    "Total Comments", "Avg Likes", "Avg Eng Rate %",
  ]);
  s3HdrRow.height = 22;
  s3HdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  const types: Array<"Reel" | "Carousel" | "Static / Image"> = [
    "Reel", "Carousel", "Static / Image",
  ];

  types.forEach((type, i) => {
    const typePosts = posts.filter((p) => p.contentType === type);
    const count = typePosts.length;
    const pct = posts.length > 0 ? ((count / posts.length) * 100).toFixed(1) + "%" : "0%";
    const totalLikes = typePosts.reduce((s, p) => s + p.likesCount, 0);
    const totalComments = typePosts.reduce((s, p) => s + p.commentsCount, 0);
    const avgLikes = count > 0 ? Math.round(totalLikes / count) : 0;
    const avgEng =
      count > 0 && profile.followersCount > 0
        ? (((avgLikes + Math.round(totalComments / count)) / profile.followersCount) * 100).toFixed(2) + "%"
        : "0.00%";

    const r = s3.addRow([type, count, pct, totalLikes, totalComments, avgLikes, avgEng]);
    r.height = 20;
    const bg = contentTypeBg(type);
    r.eachCell({ includeEmpty: true }, (cell) => {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + bg } };
      cell.font = { name: HEADER_FONT, size: 11 };
      cell.numFmt = i < 2 ? "General" : "#,##0";
    });
  });

  // Totals
  const s3Total = s3.addRow([
    "TOTAL", posts.length, "100%",
    posts.reduce((s, p) => s + p.likesCount, 0),
    posts.reduce((s, p) => s + p.commentsCount, 0),
    posts.length > 0
      ? Math.round(posts.reduce((s, p) => s + p.likesCount, 0) / posts.length)
      : 0,
    profile.followersCount > 0
      ? (
          (posts.reduce((s, p) => s + p.likesCount + p.commentsCount, 0) /
            posts.length /
            profile.followersCount) *
          100
        ).toFixed(2) + "%"
      : "0%",
  ]);
  s3Total.eachCell({ includeEmpty: true }, (cell) => goldTotal(cell, cell.value));
  s3Total.height = 20;

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 4 — Hashtag Analysis
  // ──────────────────────────────────────────────────────────────────────────
  const s4 = wb.addWorksheet("🏷️ Hashtag Analysis");
  s4.columns = [
    { key: "hashtag", width: 28 },
    { key: "posts", width: 10 },
    { key: "totalLikes", width: 14 },
    { key: "totalComments", width: 16 },
    { key: "avgLikes", width: 14 },
  ];

  const s4HdrRow = s4.addRow([
    "Hashtag", "Posts Used", "Total Likes", "Total Comments", "Avg Likes / Post",
  ]);
  s4HdrRow.height = 22;
  s4HdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  // Aggregate hashtags
  const hashtagMap = new Map<string, { posts: number; likes: number; comments: number }>();
  for (const post of posts) {
    for (const tag of post.hashtags) {
      const existing = hashtagMap.get(tag) || { posts: 0, likes: 0, comments: 0 };
      hashtagMap.set(tag, {
        posts: existing.posts + 1,
        likes: existing.likes + post.likesCount,
        comments: existing.comments + post.commentsCount,
      });
    }
  }

  const sortedHashtags = [...hashtagMap.entries()]
    .sort(([, a], [, b]) => b.likes - a.likes)
    .slice(0, 100);

  sortedHashtags.forEach(([tag, data], i) => {
    const avgLikes = Math.round(data.likes / data.posts);
    const r = s4.addRow([tag, data.posts, data.likes, data.comments, avgLikes]);
    r.height = 18;
    const bg = i % 2 === 0 ? "F5F1EB" : "FAF7F4";
    r.eachCell({ includeEmpty: true }, (cell) => {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + bg } };
      cell.font = { name: HEADER_FONT, size: 10 };
    });
    r.getCell("totalLikes").numFmt = "#,##0";
    r.getCell("totalComments").numFmt = "#,##0";
    r.getCell("avgLikes").numFmt = "#,##0";
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 5 — Top Posts
  // ──────────────────────────────────────────────────────────────────────────
  const s5 = wb.addWorksheet("🏆 Top Posts");
  s5.columns = s2.columns;

  const s5HdrRow = s5.addRow(s2Headers);
  s5HdrRow.height = 22;
  s5HdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  const topPosts = [...posts]
    .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount))
    .slice(0, 10);

  const medals = ["🥇", "🥈", "🥉"];

  topPosts.forEach((post, idx) => {
    const medal = medals[idx] || "";
    const rowNum = s5.rowCount + 1;
    const r = s5.addRow({
      num: (medal ? medal + " " : "") + (idx + 1),
      date: post.timestamp
        ? new Date(post.timestamp).toLocaleDateString("en-GB")
        : "",
      type: post.contentType,
      caption: truncate(post.caption, 90),
      hashtags: post.hashtags.slice(0, 5).join(" "),
      likes: post.likesCount,
      comments: post.commentsCount,
      engagement: { formula: `F${rowNum}+G${rowNum}` },
      engRate: {
        formula: `IF(F${rowNum}+G${rowNum}>0,(F${rowNum}+G${rowNum})/${profile.followersCount}*100,0)`,
      },
      slides: post.slidesCount || "",
      account: post.ownerUsername || handle,
      url: post.url,
    });
    r.height = 20;
    rowBg(r, contentTypeBg(post.contentType));
    r.getCell("likes").numFmt = "#,##0";
    r.getCell("comments").numFmt = "#,##0";
    r.getCell("engagement").numFmt = "#,##0";
    r.getCell("engRate").numFmt = "0.00";
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SHEET 6 — Reel Analysis
  // ──────────────────────────────────────────────────────────────────────────
  const s6 = wb.addWorksheet("🎬 Reel Analysis");
  const reels = posts
    .filter((p) => p.contentType === "Reel")
    .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount));

  s6.columns = s2.columns;

  // KPI strip
  const totalReels = reels.length;
  const avgReelLikes =
    reels.length > 0
      ? Math.round(reels.reduce((s, p) => s + p.likesCount, 0) / reels.length)
      : 0;
  const avgReelComments =
    reels.length > 0
      ? Math.round(reels.reduce((s, p) => s + p.commentsCount, 0) / reels.length)
      : 0;
  const topReelLikes = reels.length > 0 ? Math.max(...reels.map((p) => p.likesCount)) : 0;

  const kpiLabels = ["Total Reels", "Avg Likes", "Avg Comments", "Top Reel Likes"];
  const kpiVals = [totalReels, avgReelLikes, avgReelComments, topReelLikes];

  const kpiHdrRow = s6.addRow(kpiLabels);
  kpiHdrRow.height = 22;
  kpiHdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  const kpiValRow = s6.addRow(kpiVals);
  kpiValRow.height = 22;
  kpiValRow.eachCell({ includeEmpty: true }, (cell) => goldTotal(cell, cell.value));

  s6.addRow([]);

  const s6HdrRow = s6.addRow(s2Headers);
  s6HdrRow.height = 22;
  s6HdrRow.eachCell((cell) => darkHeader(cell, cell.value as string));

  reels.forEach((post, idx) => {
    const rowNum = s6.rowCount + 1;
    const r = s6.addRow({
      num: idx + 1,
      date: post.timestamp
        ? new Date(post.timestamp).toLocaleDateString("en-GB")
        : "",
      type: post.contentType,
      caption: truncate(post.caption, 90),
      hashtags: post.hashtags.slice(0, 5).join(" "),
      likes: post.likesCount,
      comments: post.commentsCount,
      engagement: { formula: `F${rowNum}+G${rowNum}` },
      engRate: {
        formula: `IF(F${rowNum}+G${rowNum}>0,(F${rowNum}+G${rowNum})/${profile.followersCount}*100,0)`,
      },
      slides: "",
      account: post.ownerUsername || handle,
      url: post.url,
    });
    r.height = 18;
    rowBg(r, REEL_GREEN);
    r.getCell("likes").numFmt = "#,##0";
    r.getCell("comments").numFmt = "#,##0";
    r.getCell("engagement").numFmt = "#,##0";
    r.getCell("engRate").numFmt = "0.00";
  });

  // Note at bottom
  s6.addRow([]);
  const noteRow = s6.addRow([
    "NOTE: View/play counts are not available via public Instagram API and are therefore not included in this analysis.",
  ]);
  s6.mergeCells(noteRow.number, 1, noteRow.number, 12);
  noteRow.getCell(1).font = { name: HEADER_FONT, italic: true, color: { argb: "FF888888" }, size: 10 };
  noteRow.getCell(1).alignment = { wrapText: true };
  noteRow.height = 30;

  // ── WRITE FILE ──────────────────────────────────────────────────────────────
  await wb.xlsx.writeFile(outputPath);
  console.log(`[excel] Written to ${outputPath}`);
}
