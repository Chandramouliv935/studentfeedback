import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({ region: "ap-south-1" });
const BUCKET_NAME = "feedbackpulse-data-yuvaraj";
import Sentiment from "sentiment";
import cors from "cors";

const app = express();
const PORT = 3000;
const sentiment = new Sentiment();

// Text Cleaning Module
function cleanText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "") // Remove special characters
    .trim();
}

// Sentiment Analysis Module
function analyzeSentiment(text: string): "Positive" | "Negative" | "Neutral" {
  const result = sentiment.analyze(text);
  if (result.score > 0) return "Positive";
  if (result.score < 0) return "Negative";
  return "Neutral";
}

async function startServer() {

  app.use(cors());
  app.use(express.json());

  // 1. Feedback Submission API
  app.post("/api/feedback", async (req, res) => {
    const { name, department, feedbackText } = req.body;

    if (!name || !department || !feedbackText) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const cleaned = cleanText(feedbackText);
    const sentimentLabel = analyzeSentiment(cleaned);

    const feedbackEntry = {
      id: Date.now().toString(),
      name,
      department,
      originalText: feedbackText,
      cleanedText: cleaned,
      sentiment: sentimentLabel,
      timestamp: new Date().toISOString(),
    };

    await s3.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: `feedback_${feedbackEntry.id}.json`,
      Body: JSON.stringify(feedbackEntry, null, 2),
      ContentType: "application/json",
      ServerSideEncryption: "AES256",
    }));

    res.status(201).json({ message: "Feedback processed", entry: feedbackEntry });
  });

  // 2. Summary Report API
  app.get("/api/summary", async (req, res) => {
    try {
      const listed = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET_NAME }));
      const feedbackList = await Promise.all(
        (listed.Contents || []).map(async (obj) => {
          const result = await s3.send(new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: obj.Key!,
          }));
          const body = await result.Body!.transformToString();
          return JSON.parse(body);
        })
      );

      const total = feedbackList.length;
      const positive = feedbackList.filter(f => f.sentiment === "Positive").length;
      const negative = feedbackList.filter(f => f.sentiment === "Negative").length;
      const neutral = feedbackList.filter(f => f.sentiment === "Neutral").length;

      res.json({
        total,
        breakdown: {
          positive: total ? (positive / total) * 100 : 0,
          negative: total ? (negative / total) * 100 : 0,
          neutral: total ? (neutral / total) * 100 : 0,
        },
        recent: feedbackList.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 5),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch summary" });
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
