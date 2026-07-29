# Cardinal Fine Painting — Color Visualizer Backend

This small server holds your image-generation API key **securely** so it never
appears in your public website code. It receives a photo + instructions from your
visualizer page, calls the AI image-editing model, and returns the repainted image.

## What you'll need
- A free Railway account (railway.app) — same idea as your PlayBreakdown backend
- A fal.ai account (fal.ai) for the image model — pay-per-image, ~4 cents each

## Setup — one time

### 1. Get your fal.ai API key
1. Go to fal.ai and sign up
2. Add a payment method (you're billed per image, ~$0.04 each; no monthly fee)
3. Go to your dashboard → API Keys → create a key → copy it

### 2. Deploy this backend to Railway
1. Go to railway.app → New Project → "Deploy from local" (or GitHub)
2. Upload these files (server.js, package.json)
3. In Railway → your project → **Variables**, add:
   - Key:  `FAL_KEY`
   - Value: (paste your fal.ai key)
4. Railway auto-builds and gives you a public URL like
   `https://cardinal-visualizer-production.up.railway.app`
5. Your generate endpoint is that URL + `/generate`

### 3. Connect your website
1. Open `visualizer.html`
2. Find the line: `const BACKEND_URL = "REPLACE_WITH_YOUR_RAILWAY_URL";`
3. Replace it with your Railway URL + `/generate`, e.g.
   `const BACKEND_URL = "https://cardinal-visualizer-production.up.railway.app/generate";`
4. Re-deploy your site to Netlify

## Cost protection built in
- **CORS lock:** only cardinalfinepainting.com can call this backend
- **Rate limit:** max 15 previews per device per hour
- You only pay for images that actually generate

## Testing tip
While testing, if your site is still on the netlify.app address, add that URL to
the `ALLOWED` list near the top of server.js, then remove it once your real
domain is live.

## Switching image models later
The model is set in server.js (currently fal.ai FLUX.1 Kontext). You can swap the
endpoint/model there without touching your website.
