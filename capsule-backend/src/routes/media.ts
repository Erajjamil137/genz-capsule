import { Router } from "express";
import { authRequired } from "../middleware/auth.js";
import { store } from "../store/index.js";

export const mediaRouter = Router();

const ALLOWED = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

mediaRouter.post("/upload-media", authRequired, async (req, res) => {
  const { data, mime, filename } = req.body as {
    data?: string;
    mime?: string;
    filename?: string;
  };

  if (!data || !mime || !filename) {
    res.status(400).json({ error: "data, mime, and filename required" });
    return;
  }
  if (!ALLOWED.has(mime)) {
    res.status(400).json({ error: "Only JPEG, PNG, GIF, or WebP images allowed" });
    return;
  }

  const base64 = data.includes(",") ? data.split(",")[1]! : data;
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length > MAX_BYTES) {
    res.status(400).json({ error: "Max file size is 5MB" });
    return;
  }

  try {
    const url = await store.uploadPhoto(req.user!.userId, {
      data: buffer,
      mime,
      filename,
    });
    res.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    res.status(500).json({ error: message });
  }
});
