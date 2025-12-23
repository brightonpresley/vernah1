<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1zQnaTheyvRt3R9Dn96ZHbcjJdHETczss

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
- Add a `.env.local` file (ignored by git). Store **server-side secrets** (e.g. `GEMINI_API_KEY`, `SENDGRID_API_KEY`, `TWILIO_*`) in your backend or CI secrets — do NOT inline them into the client bundle.
   See `.env.example` for variable names and examples.

To run the local OTP API server (recommended for verification SMS/email):

1. Set `VITE_API_BASE=http://localhost:4000` in `.env.local` (or edit `.env.example`).
2. Add provider keys (optional) in `.env.local`:
   - `SENDGRID_API_KEY` and `SENDGRID_FROM` to enable email delivery
   - `TWILIO_SID`, `TWILIO_TOKEN`, and `TWILIO_FROM` to enable SMS delivery
3. Start the API server: `npm run start:api` (runs on port 4000)
4. Then use the app verify flow which will call `/api/send-otp` and `/api/verify-otp`.

Note: If no provider keys are set, the API returns a `simulated` response with the OTP for local testing only (do NOT show codes in production).

---

Deploying to Railway (quick guide) 🚆

1. Commit your changes and push to your GitHub repository.
2. Create a new project on Railway and connect your GitHub repo.
3. Set environment variables in Railway (Project > Variables):
   - `VITE_API_BASE` (set to your Railway app URL, e.g., `https://your-app.up.railway.app`)
   - `SENDGRID_API_KEY` and `SENDGRID_FROM` (if using SendGrid)
   - `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` (if using Twilio)
   - `REDIS_URL` if you want Redis-backed OTP storage (Railway offers Redis plugin)
4. Railway will detect the project and use `npm start` (or the `Procfile`) to start the service. The start script builds the frontend and launches the API server.

Notes:
- The server listens on `process.env.PORT` (Railway sets this automatically).
- For production, configure a Redis instance in Railway and set `REDIS_URL` to enable robust OTP storage and TTL.
- If you prefer to deploy frontend and API as separate services, create two Railway services (one running `vite build` + static hosting, the other running API), and set `VITE_API_BASE` accordingly.

3. Run the app locally:
   `npm run dev`

For a production preview, build and preview the app:
   `npm run build && npm run preview`

See `DEVELOPMENT.md` for dev tooling, linting, and Husky setup.
