import { ApifyClient } from "apify-client";

export interface InstagramPost {
  url: string;
  type: string;
  productType: string;
  contentType: "Reel" | "Carousel" | "Static / Image";
  caption: string;
  likesCount: number;
  commentsCount: number;
  timestamp: string;
  ownerUsername: string;
  ownerFullName: string;
  hashtags: string[];
  slidesCount: number;
}

function deriveContentType(
  productType: string,
  type: string
): InstagramPost["contentType"] {
  if (productType === "clips") return "Reel";
  if (type === "Sidecar") return "Carousel";
  return "Static / Image";
}

export async function scrapeInstagramPosts(
  handle: string
): Promise<InstagramPost[]> {
  const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

  console.log(`[instagram] Starting post scrape for @${handle}`);

  const run = await client.actor("apify/instagram-post-scraper").call({
    username: [handle],
    resultsLimit: 50,
  });

  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  console.log(`[instagram] Got ${items.length} posts`);

  if (items.length === 0) {
    throw new Error(
      `No posts found for @${handle}. Account may be private or handle is incorrect.`
    );
  }

  return items.map((item: Record<string, unknown>) => ({
    url: (item.url as string) || "",
    type: (item.type as string) || "",
    productType: (item.productType as string) || "",
    contentType: deriveContentType(
      (item.productType as string) || "",
      (item.type as string) || ""
    ),
    caption: (item.caption as string) || "",
    likesCount: (item.likesCount as number) || 0,
    commentsCount: (item.commentsCount as number) || 0,
    timestamp: (item.timestamp as string) || "",
    ownerUsername: (item.ownerUsername as string) || handle,
    ownerFullName: (item.ownerFullName as string) || "",
    hashtags: Array.isArray(item.hashtags) ? (item.hashtags as string[]) : [],
    slidesCount: Array.isArray(item.childPosts)
      ? (item.childPosts as unknown[]).length
      : 0,
  }));
}
