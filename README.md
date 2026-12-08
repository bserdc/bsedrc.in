<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/9d498bce-12d8-41f1-baf4-a78617009f97

## Run Locally

**Prerequisites:**  Node.js

The frontend application lives in `frontend/`. Backend code and Supabase migrations live in `backend/`.

The active Supabase migrations are in `../backend/supabase/migrations/`. Previous project migrations are retained in `../backend/supabase/legacy-migrations/` and are not part of the active sequence. Apply the active migrations in order to a new Supabase project; if the legacy migrations have already been applied to a database, reconcile its schema before applying this set.

Copy `../backend/.env.example` to `../backend/.env` and set the Supabase credentials. User signup and login are available at `POST /api/auth/register` and `POST /api/auth/login`; login verifies the selected position against the active Supabase profile. Supported positions are super admin (`admin`), district, block, school, teacher, student, and staff. Signup creates an active `student` profile through the `024_auth_profile_signup.sql` trigger. Submit student registration as `multipart/form-data` to `POST /api/student-registration` with `name`, `district_id`, `block_id`, `school_id`, `class_id`, `mobile`, `payment_method` (`ONLINE` or `CASH`), and a PNG/JPEG `photo`; optional student details are also accepted. A valid student bearer token links the student row to that profile. Registration cards are generated and recorded after payment is confirmed or cash payment is approved. Payment/card processing also requires Razorpay and Cloudflare R2 credentials. Public registration status, card, and payment lookups use the registration number and mobile number directly; no OTP is used, and these endpoints remain rate-limited.

1. From the repository root, install dependencies:
   `cd frontend`
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. From the `frontend/` directory, run the app:
   `npm run dev`
