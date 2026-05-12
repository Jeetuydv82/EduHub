# EduHub — Setup Checklist

## 1. External Services to Create

- [ ] **Supabase** — [supabase.com](https://supabase.com) → Create project, enable pgvector extension, copy both connection strings
- [ ] **Google Cloud Console** — Create OAuth 2.0 credentials, add redirect URI: `http://localhost:3000/api/auth/callback/google`
- [ ] **GitHub** — Create OAuth App at Settings → Developer Settings, callback URL: `http://localhost:3000/api/auth/callback/github`
- [ ] **Google AI Studio** — Get Gemini API key at [makersuite.google.com](https://makersuite.google.com)
- [ ] **UploadThing** — Create app at [uploadthing.com](https://uploadthing.com), copy secret and app ID
- [ ] **Resend** — Create account at [resend.com](https://resend.com), verify domain, copy API key
- [ ] **Google AdSense** — Apply at [adsense.google.com](https://adsense.google.com), get Publisher ID

## 2. Setup Commands (run in order)

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill values
cp .env.example .env.local

# 3. Enable pgvector on Supabase
# Go to: Supabase Dashboard → SQL Editor → Run:
# CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

# 4. Push schema to database
npx prisma db push

# 5. Generate Prisma client
npx prisma generate

# 6. Run seed
npx prisma db seed

# 7. Start dev server
npm run dev
```

## 3. Post-Deploy Checklist

- [ ] Update Google OAuth redirect URI to production URL
- [ ] Update GitHub OAuth callback URL to production URL
- [ ] Set `NEXTAUTH_URL` to production domain in Vercel env vars
- [ ] Add `ads.txt` to `/public/ads.txt`: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
- [ ] Run `npx prisma migrate deploy` if using migrations
