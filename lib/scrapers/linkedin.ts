import { ApifyClient } from "apify-client";

export interface LinkedInData {
  description: string;
  followerCount: number;
  specialties: string[];
  about: string;
  name: string;
  available: boolean;
}

export async function scrapeLinkedIn(
  linkedinUrl: string
): Promise<LinkedInData> {
  const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

  console.log(`[linkedin] Starting LinkedIn scrape for ${linkedinUrl}`);

  try {
    const run = await client.actor("apify/linkedin-profile-scraper").call({
      profileUrls: [linkedinUrl],
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`[linkedin] Got ${items.length} LinkedIn records`);

    if (items.length === 0) {
      return {
        description: "",
        followerCount: 0,
        specialties: [],
        about: "",
        name: "",
        available: false,
      };
    }

    const item = (items[0] || {}) as Record<string, unknown>;

    return {
      description:
        (item.description as string) || (item.tagline as string) || "",
      followerCount:
        (item.followerCount as number) ||
        (item.followers_count as number) ||
        0,
      specialties: Array.isArray(item.specialties)
        ? (item.specialties as string[])
        : [],
      about: (item.about as string) || (item.summary as string) || "",
      name: (item.name as string) || (item.companyName as string) || "",
      available: true,
    };
  } catch (err) {
    console.error(`[linkedin] Scrape failed:`, err);
    return {
      description: "",
      followerCount: 0,
      specialties: [],
      about: "",
      name: "",
      available: false,
    };
  }
}
