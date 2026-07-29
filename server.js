import express from "express";
import cors from "cors";

const app = express();
app.use(express.json({ limit: "12mb" }));

// ---- CORS: only allow your own site to call this backend ----
const ALLOWED = [
  "https://cardinalfinepainting.com",
  "https://www.cardinalfinepainting.com"
];
app.use(cors({
  origin: (origin, cb) => {
    // allow no-origin (curl/health checks) and your domain
    if (!origin || ALLOWED.includes(origin)) return cb(null, true);
    // during testing you can temporarily allow your netlify URL by adding it above
    return cb(null, false);
  }
}));

// ---- Simple rate limit: cap requests per IP per hour to protect your budget ----
const hits = new Map();
const LIMIT = 15;          // max generations per IP per window
const WINDOW = 60 * 60 * 1000; // 1 hour
function rateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, start: now };
  if (now - rec.start > WINDOW) { rec.count = 0; rec.start = now; }
  rec.count++;
  hits.set(ip, rec);
  return rec.count > LIMIT;
}

app.get("/", (_req, res) => res.send("Cardinal visualizer backend is running."));

app.post("/generate", async (req, res) => {
  try {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
    if (rateLimited(ip)) {
      return res.status(429).json({ error: "Too many previews from this device. Please try again later or call us." });
    }

    const { image, instruction } = req.body || {};
    if (!image || !instruction) {
      return res.status(400).json({ error: "Missing image or instruction." });
    }

    const KEY = process.env.FAL_KEY;
    if (!KEY) return res.status(500).json({ error: "Server not configured (missing FAL_KEY)." });

    // fal.ai FLUX.1 Kontext [pro] — image editing model (~$0.04/image).
    // It accepts an input image (as a data URL) + a text edit instruction.
    const r = await fetch("https://fal.run/fal-ai/flux-pro/kontext", {
      method: "POST",
      headers: {
        "Authorization": "Key " + KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: instruction,
        image_url: image,          // data URL is accepted
        guidance_scale: 3.5,
        num_images: 1,
        safety_tolerance: "2",
        output_format: "jpeg"
      })
    });

    if (!r.ok) {
      const txt = await r.text();
      console.error("fal error", r.status, txt);
      return res.status(502).json({ error: "Image service error (" + r.status + ")." });
    }

    const data = await r.json();
    const url = data?.images?.[0]?.url;
    if (!url) return res.status(502).json({ error: "No image returned." });

    return res.json({ image: url });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Unexpected server error." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Visualizer backend listening on " + PORT));
