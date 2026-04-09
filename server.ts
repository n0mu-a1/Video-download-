import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import cors from "cors";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Route to fetch X video info
  app.get("/api/download", async (req, res) => {
    const tweetUrl = req.query.url as string;
    if (!tweetUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // Extract tweet ID
      const match = tweetUrl.match(/\/status\/(\d+)/);
      if (!match) {
        return res.status(400).json({ error: "Invalid X URL" });
      }
      const tweetId = match[1];

      // Fetch tweet data from syndication API (used for embeds)
      // This is a public endpoint that doesn't require auth tokens for public tweets
      const response = await axios.get(`https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&lang=en`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        }
      });

      const data = response.data;
      if (!data || !data.video) {
        return res.status(404).json({ error: "No video found in this tweet" });
      }

      const videoInfo = data.video;
      const variants = videoInfo.variants || [];
      
      // Filter for MP4 and sort by bitrate/quality
      const mp4Variants = variants
        .filter((v: any) => v.type === 'video/mp4')
        .sort((a: any, b: any) => (b.bitrate || 0) - (a.bitrate || 0));

      if (mp4Variants.length === 0) {
        return res.status(404).json({ error: "No downloadable MP4 variants found" });
      }

      res.json({
        id: tweetId,
        text: data.text,
        user: data.user,
        thumbnail: videoInfo.poster,
        duration: videoInfo.duration_ms,
        variants: mp4Variants.map((v: any) => ({
          url: v.src,
          type: v.type,
          bitrate: v.bitrate,
          // Try to guess resolution from URL if possible, or just use bitrate
          quality: v.src.includes('720p') ? '720p' : v.src.includes('480p') ? '480p' : v.src.includes('360p') ? '360p' : `${Math.round(v.bitrate / 1000)}kbps`
        }))
      });

    } catch (error: any) {
      console.error("Error fetching tweet:", error.message);
      res.status(500).json({ error: "Failed to fetch video information. The tweet might be private or deleted." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
