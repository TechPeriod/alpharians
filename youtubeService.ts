import { AlphaVideo } from './types';

const CHANNEL_ID = 'UCtSyweTUP8dhTWfsybLFdRw';
const RSS_JSON_URL = `https://api.rss2json.com/v1/api.json?rss_url=https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

export const youtubeService = {
  async fetchAlphaHourVideos(): Promise<AlphaVideo[]> {
    try {
      const response = await fetch(RSS_JSON_URL);
      const data = await response.json();

      if (data.status === 'ok' && data.items) {
        return data.items.map((item: any) => {
          // Robust ID extraction from link or guid
          const videoId = item.link.split('v=')[1] || item.guid.split(':')[2];
          return {
            id: videoId,
            title: item.title,
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            duration: 'Live',
            author: item.author,
            views: 'Recent',
            videoId: videoId,
            uploadDate: item.pubDate
          };
        });
      }
      return [];
    } catch (error) {
      console.error("Fetch failed:", error);
      return [];
    }
  }
};