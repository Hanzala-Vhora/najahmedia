import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  ShadingType,
  convertInchesToTwip,
  VerticalAlign,
} from "docx";
import * as fs from "fs";
import { InstagramPost } from "@/lib/scrapers/instagram";
import { InstagramProfile } from "@/lib/scrapers/profile";
import { WebsiteData } from "@/lib/scrapers/website";
import { LinkedInData } from "@/lib/scrapers/linkedin";
import { BrandAnalysis } from "@/lib/ai/analysis";

// ─── COLOUR PALETTE ────────────────────────────────────────────────────────────
const DARK_BG = "1A1A2E";
const RED_ACCENT = "C8102E";
const OFF_WHITE = "F5F1EB";
const TEXT_DARK = "2C2C2C";
const BORDER_COLOR = "E0DDD6";
const ALT_ROW = "FAF7F4";
const GREEN = "2E7D32";
const AMBER = "E65100";
const RED_SCORE = "C62828";
const GOLD = "F5A623";

// ─── HELPERS ───────────────────────────────────────────────────────────────────

function darkBanner(text: string): Table {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 9360, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: DARK_BG, fill: DARK_BG },
            margins: {
              top: convertInchesToTwip(0.15),
              bottom: convertInchesToTwip(0.15),
              left: convertInchesToTwip(0.2),
              right: convertInchesToTwip(0.2),
            },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text,
                    bold: true,
                    size: 28,
                    color: "FFFFFF",
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    columnWidths: [9360],
  });
}

function spacer(lines = 1): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text: " ".repeat(lines), size: 24 })],
  });
}

function bodyParagraph(text: string, color = TEXT_DARK): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        size: 22,
        color,
        font: "Arial",
      }),
    ],
    spacing: { after: 160 },
  });
}

function splitParagraphs(text: string, color = TEXT_DARK): Paragraph[] {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => bodyParagraph(p, color));
}

function bulletList(items: string[]): Paragraph[] {
  return items.map(
    (item) =>
      new Paragraph({
        bullet: { level: 0 },
        children: [
          new TextRun({
            text: item,
            size: 22,
            color: TEXT_DARK,
            font: "Arial",
          }),
        ],
        spacing: { after: 120 },
      })
  );
}

function kpiTable(
  metrics: Array<{ label: string; value: string }>
): Table {
  const cellW = Math.floor(9360 / metrics.length);
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: metrics.map(() => cellW),
    rows: [
      new TableRow({
        children: metrics.map(
          (m) =>
            new TableCell({
              width: { size: cellW, type: WidthType.DXA },
              shading: {
                type: ShadingType.CLEAR,
                color: DARK_BG,
                fill: DARK_BG,
              },
              margins: {
                top: convertInchesToTwip(0.12),
                bottom: convertInchesToTwip(0.12),
                left: convertInchesToTwip(0.12),
                right: convertInchesToTwip(0.12),
              },
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: m.value,
                      bold: true,
                      size: 32,
                      color: GOLD,
                      font: "Arial",
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: m.label,
                      size: 18,
                      color: "CCCCCC",
                      font: "Arial",
                    }),
                  ],
                }),
              ],
            })
        ),
      }),
    ],
  });
}

function simpleTable(
  headers: string[],
  rows: string[][],
  colWidths: number[]
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h, i) =>
        new TableCell({
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: {
            type: ShadingType.CLEAR,
            color: DARK_BG,
            fill: DARK_BG,
          },
          margins: {
            top: convertInchesToTwip(0.08),
            bottom: convertInchesToTwip(0.08),
            left: convertInchesToTwip(0.1),
            right: convertInchesToTwip(0.1),
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: h,
                  bold: true,
                  size: 20,
                  color: "FFFFFF",
                  font: "Arial",
                }),
              ],
            }),
          ],
        })
    ),
  });

  const dataRows = rows.map(
    (row, rowIdx) =>
      new TableRow({
        children: row.map(
          (cell, i) =>
            new TableCell({
              width: { size: colWidths[i], type: WidthType.DXA },
              shading: {
                type: ShadingType.CLEAR,
                color: rowIdx % 2 === 0 ? OFF_WHITE : ALT_ROW,
                fill: rowIdx % 2 === 0 ? OFF_WHITE : ALT_ROW,
              },
              margins: {
                top: convertInchesToTwip(0.07),
                bottom: convertInchesToTwip(0.07),
                left: convertInchesToTwip(0.1),
                right: convertInchesToTwip(0.1),
              },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: cell,
                      size: 20,
                      color: TEXT_DARK,
                      font: "Arial",
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows],
  });
}

function scoreColor(score: number): string {
  if (score >= 8) return GREEN;
  if (score >= 6) return AMBER;
  return RED_SCORE;
}

// ─── MAIN DOCUMENT BUILDER ─────────────────────────────────────────────────────

export async function generateDocument(
  outputPath: string,
  brandName: string,
  handle: string,
  websiteUrl: string,
  linkedinUrl: string | undefined,
  posts: InstagramPost[],
  profile: InstagramProfile,
  website: WebsiteData,
  linkedin: LinkedInData | null,
  analysis: BrandAnalysis
): Promise<void> {
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ─── COMPUTE STATS ──────────────────────────────────────────────────────────
  const reels = posts.filter((p) => p.contentType === "Reel");
  const carousels = posts.filter((p) => p.contentType === "Carousel");
  const statics = posts.filter((p) => p.contentType === "Static / Image");

  const avgLikes =
    posts.length > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.likesCount, 0) / posts.length
        )
      : 0;
  const avgComments =
    posts.length > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.commentsCount, 0) / posts.length
        )
      : 0;

  const engRate =
    profile.followersCount > 0
      ? (((avgLikes + avgComments) / profile.followersCount) * 100).toFixed(2)
      : "0.00";

  function typeStats(arr: InstagramPost[]) {
    if (arr.length === 0)
      return { count: 0, avgLikes: 0, avgEng: "0.00%" };
    const al = Math.round(
      arr.reduce((s, p) => s + p.likesCount, 0) / arr.length
    );
    const ac = Math.round(
      arr.reduce((s, p) => s + p.commentsCount, 0) / arr.length
    );
    const eng =
      profile.followersCount > 0
        ? (((al + ac) / profile.followersCount) * 100).toFixed(2) + "%"
        : "0.00%";
    return { count: arr.length, avgLikes: al, avgEng: eng };
  }

  const reelStats = typeStats(reels);
  const carStats = typeStats(carousels);
  const statStats = typeStats(statics);

  const channels = ["Instagram", linkedinUrl ? "LinkedIn" : null, "Website"]
    .filter(Boolean)
    .join(", ");

  // ─── SECTIONS ───────────────────────────────────────────────────────────────
  const children: (Paragraph | Table)[] = [];

  // ── COVER PAGE ─────────────────────────────────────────────────────────────
  // Top red accent bar
  children.push(
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [9360],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 9360, type: WidthType.DXA },
              shading: {
                type: ShadingType.CLEAR,
                color: RED_ACCENT,
                fill: RED_ACCENT,
              },
              margins: { top: 160, bottom: 160 },
              children: [new Paragraph({ children: [] })],
            }),
          ],
        }),
      ],
    })
  );

  children.push(spacer(8));

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: brandName.toUpperCase(),
          bold: true,
          size: 72,
          color: TEXT_DARK,
          font: "Arial",
        }),
      ],
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "DIGITAL PRESENCE & BRAND AUDIT",
          bold: true,
          size: 32,
          color: RED_ACCENT,
          font: "Arial",
        }),
      ],
      spacing: { after: 600 },
    })
  );

  children.push(spacer(6));

  const coverDetails = [
    { label: "Date", value: today },
    { label: "Prepared by", value: "Najah Media" },
    { label: "Channels Audited", value: channels },
    { label: "Instagram Handle", value: `@${handle}` },
  ];

  for (const d of coverDetails) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `${d.label}: `,
            bold: true,
            size: 22,
            color: TEXT_DARK,
            font: "Arial",
          }),
          new TextRun({
            text: d.value,
            size: 22,
            color: TEXT_DARK,
            font: "Arial",
          }),
        ],
        spacing: { after: 120 },
      })
    );
  }

  children.push(spacer(8));

  // Bottom red bar
  children.push(
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [9360],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 9360, type: WidthType.DXA },
              shading: {
                type: ShadingType.CLEAR,
                color: RED_ACCENT,
                fill: RED_ACCENT,
              },
              margins: { top: 160, bottom: 160 },
              children: [new Paragraph({ children: [] })],
            }),
          ],
        }),
      ],
    })
  );

  // Page break
  children.push(
    new Paragraph({
      pageBreakBefore: true,
      children: [],
    })
  );

  // ── SECTION 01 — EXECUTIVE SUMMARY ─────────────────────────────────────────
  children.push(darkBanner("SECTION 01 — EXECUTIVE SUMMARY"));
  children.push(spacer());

  children.push(
    kpiTable([
      {
        label: "Followers",
        value: profile.followersCount.toLocaleString(),
      },
      { label: "Total Posts", value: profile.postsCount.toLocaleString() },
      {
        label: "Highlights",
        value: profile.highlightReelCount.toString(),
      },
      { label: "Avg Eng. Rate", value: `${engRate}%` },
    ])
  );

  children.push(spacer());
  children.push(...splitParagraphs(analysis.executiveSummary));
  children.push(spacer());

  // ── SECTION 02 — NAJAH UNDERSTANDING ───────────────────────────────────────
  children.push(
    darkBanner(`SECTION 02 — NAJAH MEDIA'S UNDERSTANDING OF ${brandName.toUpperCase()}`)
  );
  children.push(spacer());
  children.push(...splitParagraphs(analysis.najahUnderstanding));
  children.push(spacer());

  // ── SECTION 03 — BRAND VOICE ────────────────────────────────────────────────
  children.push(darkBanner("SECTION 03 — BRAND VOICE & PERSONALITY"));
  children.push(spacer());
  children.push(
    simpleTable(
      ["Trait", "Description", "Example from Content"],
      analysis.brandVoice.map((bv) => [bv.trait, bv.description, bv.example]),
      [1800, 3780, 3780]
    )
  );
  children.push(spacer());

  // ── SECTION 04 — INSTAGRAM OVERVIEW ────────────────────────────────────────
  children.push(darkBanner("SECTION 04 — INSTAGRAM OVERVIEW"));
  children.push(spacer());

  // Profile info table
  children.push(
    simpleTable(
      ["Metric", "Value"],
      [
        ["Handle", `@${profile.username || handle}`],
        ["Full Name", profile.fullName],
        ["Followers", profile.followersCount.toLocaleString()],
        ["Following", profile.followsCount.toLocaleString()],
        ["Total Posts", profile.postsCount.toLocaleString()],
        ["Highlights", profile.highlightReelCount.toString()],
        ["Verified", profile.verified ? "Yes ✓" : "No"],
        ["Bio", profile.biography.substring(0, 120)],
        [
          "Bio Link(s)",
          profile.externalUrls.join(", ").substring(0, 100) || "None",
        ],
      ],
      [2800, 6560]
    )
  );

  children.push(spacer());

  // Content type breakdown
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "Content Type Performance",
          bold: true,
          size: 24,
          color: TEXT_DARK,
          font: "Arial",
        }),
      ],
      spacing: { after: 160 },
    })
  );

  children.push(
    simpleTable(
      ["Content Type", "Posts", "Avg Likes", "Avg Eng. Rate"],
      [
        [
          "Reel",
          reelStats.count.toString(),
          reelStats.avgLikes.toLocaleString(),
          reelStats.avgEng,
        ],
        [
          "Carousel",
          carStats.count.toString(),
          carStats.avgLikes.toLocaleString(),
          carStats.avgEng,
        ],
        [
          "Static / Image",
          statStats.count.toString(),
          statStats.avgLikes.toLocaleString(),
          statStats.avgEng,
        ],
      ],
      [2800, 1500, 2500, 2560]
    )
  );

  children.push(spacer());
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "Instagram Strengths",
          bold: true,
          size: 24,
          color: TEXT_DARK,
          font: "Arial",
        }),
      ],
      spacing: { after: 120 },
    })
  );
  children.push(...bulletList(analysis.instagramStrengths));
  children.push(spacer());

  // ── SECTION 05 — WEBSITE OVERVIEW ──────────────────────────────────────────
  children.push(darkBanner("SECTION 05 — WEBSITE OVERVIEW"));
  children.push(spacer());

  if (website.available) {
    children.push(
      simpleTable(
        ["Attribute", "Details"],
        [
          ["URL", websiteUrl],
          ["Page Title", website.title],
          ["Status", "Live & Accessible"],
        ],
        [2800, 6560]
      )
    );
    children.push(spacer());
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "Website Strengths",
            bold: true,
            size: 24,
            color: TEXT_DARK,
            font: "Arial",
          }),
        ],
        spacing: { after: 120 },
      })
    );
    children.push(...bulletList(analysis.websiteStrengths));
  } else {
    children.push(
      bodyParagraph(
        "Website could not be fully scraped during this audit. Manual review recommended.",
        AMBER
      )
    );
  }
  children.push(spacer());

  // ── SECTION 05b — LINKEDIN (if available) ──────────────────────────────────
  if (linkedin && linkedin.available && linkedinUrl) {
    children.push(darkBanner("SECTION 05b — LINKEDIN OVERVIEW"));
    children.push(spacer());
    children.push(
      simpleTable(
        ["Attribute", "Details"],
        [
          ["Company", linkedin.name],
          ["Followers", linkedin.followerCount.toLocaleString()],
          ["Specialties", linkedin.specialties.slice(0, 5).join(", ")],
        ],
        [2800, 6560]
      )
    );
    children.push(spacer());
    if (analysis.linkedinInsights) {
      children.push(
        ...splitParagraphs(analysis.linkedinInsights)
      );
    }
    children.push(spacer());
  }

  // ── SECTION 06 — CROSS-CHANNEL CONSISTENCY ─────────────────────────────────
  children.push(
    darkBanner("SECTION 06 — CROSS-CHANNEL BRAND CONSISTENCY")
  );
  children.push(spacer());

  const scoreHeader = new TableRow({
    tableHeader: true,
    children: ["Dimension", "Score", "Out of", "Notes"].map(
      (h, i) =>
        new TableCell({
          width: {
            size: [3200, 1200, 1200, 3760][i],
            type: WidthType.DXA,
          },
          shading: {
            type: ShadingType.CLEAR,
            color: DARK_BG,
            fill: DARK_BG,
          },
          margins: {
            top: convertInchesToTwip(0.08),
            bottom: convertInchesToTwip(0.08),
            left: convertInchesToTwip(0.1),
            right: convertInchesToTwip(0.1),
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: h,
                  bold: true,
                  size: 20,
                  color: "FFFFFF",
                  font: "Arial",
                }),
              ],
            }),
          ],
        })
    ),
  });

  const scoreRows = analysis.consistencyScores.map(
    (cs, i) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 3200, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: cs.dimension,
                    size: 20,
                    bold: true,
                    color: TEXT_DARK,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 1200, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: cs.score.toString(),
                    size: 24,
                    bold: true,
                    color: scoreColor(cs.score),
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 1200, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "10",
                    size: 20,
                    color: TEXT_DARK,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 3760, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: cs.note,
                    size: 18,
                    color: TEXT_DARK,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  children.push(
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [3200, 1200, 1200, 3760],
      rows: [scoreHeader, ...scoreRows],
    })
  );

  // Legend
  children.push(spacer());
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Legend: ", bold: true, size: 18, font: "Arial", color: TEXT_DARK }),
        new TextRun({ text: "Green (8-10) = Strong  ", size: 18, color: GREEN, font: "Arial" }),
        new TextRun({ text: "Amber (6-7) = Good  ", size: 18, color: AMBER, font: "Arial" }),
        new TextRun({ text: "Red (<6) = Needs Attention", size: 18, color: RED_SCORE, font: "Arial" }),
      ],
      spacing: { after: 200 },
    })
  );
  children.push(spacer());

  // ── SECTION 07 — CELEBRATING THE WINS ──────────────────────────────────────
  children.push(darkBanner("SECTION 07 — CELEBRATING THE WINS"));
  children.push(spacer());

  const winPairs: Array<[typeof analysis.wins[0], typeof analysis.wins[0] | null]> = [];
  for (let i = 0; i < analysis.wins.length; i += 2) {
    winPairs.push([analysis.wins[i], analysis.wins[i + 1] || null]);
  }

  for (const [left, right] of winPairs) {
    const cells = [
      new TableCell({
        width: { size: 4560, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, color: OFF_WHITE, fill: OFF_WHITE },
        margins: {
          top: convertInchesToTwip(0.12),
          bottom: convertInchesToTwip(0.12),
          left: convertInchesToTwip(0.15),
          right: convertInchesToTwip(0.15),
        },
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: left.title,
                bold: true,
                size: 22,
                color: RED_ACCENT,
                font: "Arial",
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: left.description,
                size: 20,
                color: TEXT_DARK,
                font: "Arial",
              }),
            ],
          }),
        ],
      }),
    ];

    if (right) {
      cells.push(
        new TableCell({
          width: { size: 4800, type: WidthType.DXA },
          shading: { type: ShadingType.CLEAR, color: ALT_ROW, fill: ALT_ROW },
          margins: {
            top: convertInchesToTwip(0.12),
            bottom: convertInchesToTwip(0.12),
            left: convertInchesToTwip(0.15),
            right: convertInchesToTwip(0.15),
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: right.title,
                  bold: true,
                  size: 22,
                  color: RED_ACCENT,
                  font: "Arial",
                }),
              ],
              spacing: { after: 80 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: right.description,
                  size: 20,
                  color: TEXT_DARK,
                  font: "Arial",
                }),
              ],
            }),
          ],
        })
      );
    } else {
      cells.push(
        new TableCell({
          width: { size: 4800, type: WidthType.DXA },
          shading: { type: ShadingType.CLEAR, color: ALT_ROW, fill: ALT_ROW },
          children: [new Paragraph({ children: [] })],
        })
      );
    }

    children.push(
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [4560, 4800],
        rows: [new TableRow({ children: cells })],
      })
    );
    children.push(spacer());
  }

  // ── SECTION 08 — OPPORTUNITIES ──────────────────────────────────────────────
  children.push(darkBanner("SECTION 08 — WHERE TO PUT IN THE EFFORT"));
  children.push(spacer());

  children.push(
    simpleTable(
      ["Opportunity", "Recommendation"],
      analysis.opportunities.map((o) => [o.title, o.recommendation]),
      [3200, 6160]
    )
  );
  children.push(spacer());

  // ── SECTION 09 — THE VIBE ───────────────────────────────────────────────────
  children.push(darkBanner("SECTION 09 — THE VIBE"));
  children.push(spacer());

  children.push(
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [3120, 3120, 3120],
      rows: [
        new TableRow({
          children: ["Instagram", "Website", "Apps & Digital"].map(
            (h) =>
              new TableCell({
                width: { size: 3120, type: WidthType.DXA },
                shading: {
                  type: ShadingType.CLEAR,
                  color: DARK_BG,
                  fill: DARK_BG,
                },
                margins: {
                  top: convertInchesToTwip(0.1),
                  bottom: convertInchesToTwip(0.1),
                  left: convertInchesToTwip(0.12),
                  right: convertInchesToTwip(0.12),
                },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: h,
                        bold: true,
                        size: 22,
                        color: "FFFFFF",
                        font: "Arial",
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
        new TableRow({
          children: [
            analysis.vibeInstagram,
            analysis.vibeWebsite,
            analysis.vibeApps,
          ].map(
            (vibe, i) =>
              new TableCell({
                width: { size: 3120, type: WidthType.DXA },
                shading: {
                  type: ShadingType.CLEAR,
                  color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
                  fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
                },
                margins: {
                  top: convertInchesToTwip(0.15),
                  bottom: convertInchesToTwip(0.15),
                  left: convertInchesToTwip(0.12),
                  right: convertInchesToTwip(0.12),
                },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: vibe,
                        size: 20,
                        color: TEXT_DARK,
                        font: "Arial",
                        italics: true,
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
      ],
    })
  );
  children.push(spacer());

  // ── SECTION 10 — 30-DAY ACTION PLAN ────────────────────────────────────────
  children.push(darkBanner("SECTION 10 — 30-DAY ACTION PLAN"));
  children.push(spacer());

  const priorityColor = (p: string) => {
    if (p === "HIGH") return RED_ACCENT;
    if (p === "MED") return AMBER;
    return GREEN;
  };

  const actionHeader = new TableRow({
    tableHeader: true,
    children: ["Week", "Action", "Priority"].map(
      (h, i) =>
        new TableCell({
          width: { size: [1440, 6720, 1200][i], type: WidthType.DXA },
          shading: {
            type: ShadingType.CLEAR,
            color: DARK_BG,
            fill: DARK_BG,
          },
          margins: {
            top: convertInchesToTwip(0.08),
            bottom: convertInchesToTwip(0.08),
            left: convertInchesToTwip(0.1),
            right: convertInchesToTwip(0.1),
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: h,
                  bold: true,
                  size: 20,
                  color: "FFFFFF",
                  font: "Arial",
                }),
              ],
            }),
          ],
        })
    ),
  });

  const actionDataRows = analysis.actionPlan.map(
    (ap, i) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 1440, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: ap.week,
                    size: 20,
                    bold: true,
                    color: TEXT_DARK,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 6720, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: ap.action,
                    size: 20,
                    color: TEXT_DARK,
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 1200, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
              fill: i % 2 === 0 ? OFF_WHITE : ALT_ROW,
            },
            margins: {
              top: convertInchesToTwip(0.07),
              bottom: convertInchesToTwip(0.07),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: ap.priority,
                    size: 18,
                    bold: true,
                    color: priorityColor(ap.priority),
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  children.push(
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [1440, 6720, 1200],
      rows: [actionHeader, ...actionDataRows],
    })
  );

  children.push(spacer(3));

  // Footer note
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Prepared by Najah Media  |  ${today}  |  Confidential`,
          size: 18,
          color: "888888",
          font: "Arial",
          italics: true,
        }),
      ],
    })
  );

  // ─── BUILD DOCUMENT ─────────────────────────────────────────────────────────
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 12240,
              height: 15840,
            },
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log(`[docx] Written to ${outputPath}`);
}
