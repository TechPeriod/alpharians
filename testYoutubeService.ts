
import { youtubeService } from './youtubeService';

async function test() {
    console.log("Testing youtubeService...");
    const videos = await youtubeService.fetchAlphaHourVideos();
    console.log("Videos found:", videos.length);
    if (videos.length > 0) {
        console.log("First video:", videos[0]);
    } else {
        console.log("No videos found.");
    }
}

test();
