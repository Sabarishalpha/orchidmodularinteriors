export type YouTubeVideo = {
  id: string;
  title: string;
};

export type YouTubeChannelContent = {
  videos: YouTubeVideo[];
  shorts: YouTubeVideo[];
};

const CHANNEL_FEED_URL =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UCU3Y0P4rPd_ppcq4edlD_Nw";

const fallbackVideos: YouTubeVideo[] = [
  {
    id: "FerrUBGbAfg",
    title:
      "Our New Interior Showroom is Now Open in Coimbatore! | VESTA by Orchid Interiors",
  },
];

const fallbackShorts: YouTubeVideo[] = [
  { id: "FNaQnEUKB50", title: "Happy Client Testimonial" },
  { id: "QT0KK67QKG4", title: "Premium Wooden Partitions" },
  { id: "oZV4rbDo21w", title: "Premium Bedroom Interior Design" },
  { id: "qZeAvCPwcZA", title: "Modular Kitchen and Dining Design" },
  { id: "briAmRdxV80", title: "Luxury Modular Kitchen Design" },
];

function decodeXmlEntities(value: string) {
  const entities: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    quot: '"',
  };

  return value.replace(/&(amp|apos|gt|lt|quot);/g, (_, entity: string) => {
    return entities[entity];
  });
}

function readEntryValue(entry: string, expression: RegExp) {
  const value = entry.match(expression)?.[1];
  return value ? decodeXmlEntities(value.trim()) : undefined;
}

export async function getYouTubeChannelContent(): Promise<YouTubeChannelContent> {
  try {
    const response = await fetch(CHANNEL_FEED_URL, {
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      console.warn(
        `[youtube] Channel feed returned HTTP ${response.status}; using fallback videos.`,
      );
      return { videos: fallbackVideos, shorts: fallbackShorts };
    }

    const xml = await response.text();
    const entries = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? [];
    const videos: YouTubeVideo[] = [];
    const shorts: YouTubeVideo[] = [];

    for (const entry of entries) {
      const id = readEntryValue(entry, /<yt:videoId>([^<]+)<\/yt:videoId>/i);
      const title = readEntryValue(
        entry,
        /<media:title>([\s\S]*?)<\/media:title>/i,
      );
      const link = readEntryValue(
        entry,
        /<link\s+rel="alternate"\s+href="([^"]+)"/i,
      );

      if (!id || !/^[\w-]{11}$/.test(id) || !title || !link) continue;

      if (/youtube\.com\/shorts\//i.test(link)) {
        shorts.push({ id, title });
      } else if (/youtube\.com\/watch\?/i.test(link)) {
        videos.push({ id, title });
      }
    }

    return {
      videos: videos.length > 0 ? videos.slice(0, 5) : fallbackVideos,
      shorts: shorts.length > 0 ? shorts.slice(0, 10) : fallbackShorts,
    };
  } catch (error) {
    console.warn(
      "[youtube] Channel feed could not be fetched; using fallback videos.",
      error instanceof Error ? error.message : "Unknown fetch error",
    );
    return { videos: fallbackVideos, shorts: fallbackShorts };
  }
}
