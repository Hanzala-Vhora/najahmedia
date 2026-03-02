import { ApifyClient } from "apify-client";

export interface InstagramProfile {
  fullName: string;
  biography: string;
  followersCount: number;
  followsCount: number;
  postsCount: number;
  verified: boolean;
  highlightReelCount: number;
  externalUrls: string[];
  username: string;
}

export async function scrapeInstagramProfile(
  handle: string
): Promise<InstagramProfile> {
  const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

  console.log(`[profile] Starting profile scrape for @${handle}`);

  const run = await client
    .actor("coderx/instagram-profile-scraper-bio-posts")
    .call({
      usernames: [handle],
    });

  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  console.log(`[profile] Got ${items.length} profile records`);

  const item = (items[0] || {}) as Record<string, unknown>;

  return {
    fullName: (item.fullName as string) || (item.full_name as string) || "",
    biography:
      (item.biography as string) || (item.bio as string) || "",
    followersCount:
      (item.followersCount as number) ||
      (item.followers_count as number) ||
      0,
    followsCount:
      (item.followsCount as number) || (item.follows_count as number) || 0,
    postsCount:
      (item.postsCount as number) || (item.posts_count as number) || 0,
    verified: Boolean(item.verified || item.is_verified),
    highlightReelCount:
      (item.highlight_reel_count as number) ||
      (item.highlightReelCount as number) ||
      0,
    externalUrls: Array.isArray(item.externalUrls)
      ? (item.externalUrls as string[])
      : Array.isArray(item.external_urls)
      ? (item.external_urls as string[])
      : item.externalUrl
      ? [item.externalUrl as string]
      : item.external_url
      ? [item.external_url as string]
      : [],
    username: (item.username as string) || handle,
  };
}
