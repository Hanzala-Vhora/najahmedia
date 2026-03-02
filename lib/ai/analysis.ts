import Anthropic from "@anthropic-ai/sdk";
import { InstagramPost } from "@/lib/scrapers/instagram";
import { InstagramProfile } from "@/lib/scrapers/profile";
import { WebsiteData } from "@/lib/scrapers/website";
import { LinkedInData } from "@/lib/scrapers/linkedin";

export interface BrandVoiceTrait {
  trait: string;
  description: string;
  example: string;
}

export interface ConsistencyScore {
  dimension: string;
  score: number;
  max: 10;
  note: string;
}

export interface Win {
  title: string;
  description: string;
}

export interface Opportunity {
  title: string;
  recommendation: string;
}

export interface ActionPlanItem {
  week: string;
  action: string;
  priority: "HIGH" | "MED" | "LOW";
}

export interface BrandAnalysis {
  executiveSummary: string;
  najahUnderstanding: string;
  brandVoice: BrandVoiceTrait[];
  instagramStrengths: string[];
  websiteStrengths: string[];
  consistencyScores: ConsistencyScore[];
  wins: Win[];
  opportunities: Opportunity[];
  vibeInstagram: string;
  vibeWebsite: string;
  vibeApps: string;
  actionPlan: ActionPlanItem[];
  linkedinInsights: string | null;
}

function buildUserPrompt(
  brandName: string,
  handle: string,
  posts: InstagramPost[],
  profile: InstagramProfile,
  website: WebsiteData,
  linkedin: LinkedInData | null
): string {
  const avgLikes =
    posts.length > 0
      ? Math.round(posts.reduce((s, p) => s + p.likesCount, 0) / posts.length)
      : 0;
  const avgComments =
    posts.length > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.commentsCount, 0) / posts.length
        )
      : 0;

  const reels = posts.filter((p) => p.contentType === "Reel");
  const carousels = posts.filter((p) => p.contentType === "Carousel");
  const statics = posts.filter((p) => p.contentType === "Static / Image");

  const topPosts = [...posts]
    .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount))
    .slice(0, 5);

  const allHashtags = posts.flatMap((p) => p.hashtags);
  const hashtagFreq = allHashtags.reduce((acc: Record<string, number>, h) => {
    acc[h] = (acc[h] || 0) + 1;
    return acc;
  }, {});
  const topHashtags = Object.entries(hashtagFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([tag, count]) => `${tag}(${count})`);

  const sampleCaptions = posts
    .slice(0, 10)
    .map((p) => p.caption.substring(0, 200))
    .filter(Boolean);

  return `You are analysing the brand "${brandName}" for a full digital presence audit.

## INSTAGRAM DATA
- Handle: @${handle}
- Full Name: ${profile.fullName}
- Followers: ${profile.followersCount.toLocaleString()}
- Following: ${profile.followsCount.toLocaleString()}
- Total Posts: ${profile.postsCount}
- Highlights: ${profile.highlightReelCount}
- Verified: ${profile.verified}
- Bio: ${profile.biography}
- Bio Links: ${profile.externalUrls.join(", ") || "None"}

## POST PERFORMANCE (last ${posts.length} posts)
- Avg Likes: ${avgLikes}
- Avg Comments: ${avgComments}
- Reels: ${reels.length} posts, avg likes: ${reels.length > 0 ? Math.round(reels.reduce((s, p) => s + p.likesCount, 0) / reels.length) : 0}
- Carousels: ${carousels.length} posts, avg likes: ${carousels.length > 0 ? Math.round(carousels.reduce((s, p) => s + p.likesCount, 0) / carousels.length) : 0}
- Static Images: ${statics.length} posts, avg likes: ${statics.length > 0 ? Math.round(statics.reduce((s, p) => s + p.likesCount, 0) / statics.length) : 0}

## TOP 5 POSTS
${topPosts.map((p, i) => `${i + 1}. ${p.contentType} | ${p.likesCount} likes, ${p.commentsCount} comments | ${p.caption.substring(0, 150)}`).join("\n")}

## TOP HASHTAGS
${topHashtags.join(", ")}

## SAMPLE CAPTIONS
${sampleCaptions.join("\n---\n")}

## WEBSITE DATA
- URL: ${website.url}
- Title: ${website.title}
- Available: ${website.available}
${website.available ? `- Content (first 3000 chars):\n${website.markdown.substring(0, 3000)}` : "- Website could not be scraped"}

${
  linkedin && linkedin.available
    ? `## LINKEDIN DATA
- Company: ${linkedin.name}
- Description: ${linkedin.description}
- Followers: ${linkedin.followerCount.toLocaleString()}
- Specialties: ${linkedin.specialties.join(", ")}
- About: ${linkedin.about.substring(0, 1000)}`
    : "## LINKEDIN\nNot provided or not available."
}

---
Return a JSON object with EXACTLY this structure (no markdown code blocks, just raw JSON):
{
  "executiveSummary": "2-3 paragraph string...",
  "najahUnderstanding": "3-4 paragraph string about who this brand really is...",
  "brandVoice": [
    {"trait": "...", "description": "...", "example": "real example from their content"}
  ],
  "instagramStrengths": ["strength 1", "strength 2", "strength 3", "strength 4", "strength 5", "strength 6"],
  "websiteStrengths": ["strength 1", "strength 2", "strength 3", "strength 4", "strength 5"],
  "consistencyScores": [
    {"dimension": "Visual Identity", "score": 8, "max": 10, "note": "..."},
    {"dimension": "Brand Voice", "score": 7, "max": 10, "note": "..."},
    {"dimension": "Content Consistency", "score": 8, "max": 10, "note": "..."},
    {"dimension": "Cross-Channel Alignment", "score": 6, "max": 10, "note": "..."},
    {"dimension": "Audience Engagement", "score": 7, "max": 10, "note": "..."}
  ],
  "wins": [
    {"title": "Win title", "description": "What they're doing well..."}
  ],
  "opportunities": [
    {"title": "Opportunity title", "recommendation": "What they should do..."}
  ],
  "vibeInstagram": "One evocative sentence or phrase capturing the Instagram vibe",
  "vibeWebsite": "One evocative sentence or phrase capturing the website vibe",
  "vibeApps": "One evocative sentence or phrase capturing overall digital app/product vibe",
  "actionPlan": [
    {"week": "Week 1", "action": "Specific action...", "priority": "HIGH"}
  ],
  "linkedinInsights": ${linkedin && linkedin.available ? '"2-3 sentence insight about their LinkedIn presence"' : "null"}
}

Ensure brandVoice has exactly 5 traits, wins has exactly 6 items, opportunities has exactly 6 items, actionPlan has 10-12 items.`;
}

export async function runBrandAnalysis(
  brandName: string,
  handle: string,
  posts: InstagramPost[],
  profile: InstagramProfile,
  website: WebsiteData,
  linkedin: LinkedInData | null
): Promise<BrandAnalysis> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const userPrompt = buildUserPrompt(
    brandName,
    handle,
    posts,
    profile,
    website,
    linkedin
  );

  console.log(`[ai] Sending brand analysis request to Claude...`);

  let attempt = 0;
  while (attempt < 2) {
    try {
      const message = await client.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 8000,
        system:
          "You are a senior brand strategist at a media agency called Najah Media. You analyse brands with deep cultural intelligence and produce client-ready insights. You write with warmth, precision, and genuine strategic depth. Always respond in JSON only — no markdown, no code blocks, just raw JSON.",
        messages: [{ role: "user", content: userPrompt }],
      });

      const raw =
        message.content[0].type === "text" ? message.content[0].text : "";

      // Strip any accidental markdown code blocks
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsed = JSON.parse(cleaned) as BrandAnalysis;
      console.log(`[ai] Brand analysis complete`);
      return parsed;
    } catch (err) {
      attempt++;
      console.error(`[ai] Attempt ${attempt} failed:`, err);
      if (attempt >= 2) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  throw new Error("Anthropic API failed after 2 attempts");
}
