import { ApifyClient } from "apify-client";

export interface WebsiteData {
  markdown: string;
  title: string;
  url: string;
  available: boolean;
}

export async function scrapeWebsite(websiteUrl: string): Promise<WebsiteData> {
  const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

  console.log(`[website] Starting website scrape for ${websiteUrl}`);

  try {
    const run = await client.actor("apify/rag-web-browser").call({
      query: websiteUrl,
      outputFormats: ["markdown"],
      scrapingTool: "browser-playwright",
      dynamicContentWaitSecs: 15,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`[website] Got ${items.length} pages`);

    if (items.length === 0) {
      return { markdown: "", title: "", url: websiteUrl, available: false };
    }

    const item = (items[0] || {}) as Record<string, unknown>;
    const markdown =
      (item.markdown as string) ||
      (item.text as string) ||
      (item.content as string) ||
      "";
    const title =
      (item.title as string) || (item.pageTitle as string) || websiteUrl;

    return { markdown, title, url: websiteUrl, available: true };
  } catch (err) {
    console.error(`[website] Scrape failed:`, err);
    return { markdown: "", title: "", url: websiteUrl, available: false };
  }
}
