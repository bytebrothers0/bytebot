# ByteBot by ByteBrothers — Setup & Running Guide

## 1. Prerequisites
- Node.js v20+ (v24 confirmed working)
- npm v10+ (comes with Node)
- Supabase project with `pgvector` extension enabled
- AI provider API key (OpenAI recommended) or use `mock` mode for demo

## 2. Environment
Copy `.env.local.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
AI_PROVIDER=openai          # or: anthropic | groq | mock
OPENAI_API_KEY=sk-...
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WIDGET_URL=http://localhost:3000/widget.js
```

## 3. Database Setup
```bash
# Enable pgvector in your Supabase project SQL console:
create extension if not exists vector;

# Run the migration:
supabase db push   # or upload supabase/schema.sql via the SQL Editor
```

## 4. Install Dependencies
```bash
npm install
# then (once installed):
npm run build:widget   # generates public/widget.js
```

## 5. Run Locally
```bash
npm run dev          # http://localhost:3000
# In another terminal:
npm run build:widget # generates public/widget.js
```

Open your browser to http://localhost:3000:
- Landing page with live demo widget in bottom-right
- "Get Started" → sign in / sign up
- Dashboard → create a new chatbot by entering a name + website URL
- Click "Train ByteBot" → crawls & indexes your site
- Studio → 3 modes:
  - **Preview/Test**: Chat with your bot, see answers grounded in scraped content, source citations
  - **Customize**: Edit name, welcome message, primary color (#2563EB), theme (light/dark), position (bottom-right/bottom-left); live preview updates
  - **Embed**: Copy `<script src="https://YOUR_DOMAIN/widget.js" data-chatbot-id="CHATBOT_ID" async></script>`; installation guides for HTML, React/Next.js, WordPress
- Persistent bottom-right widget on every page (open/close with smooth spring animation)

## 6. Build for Production
```bash
npm run build        # Next.js production build
npm run start        # Production server
```

The `public/widget.js` bundle must be deployed alongside your Next.js app (or on a CDN). The widget reads `data-chatbot-id` from its `<script>` tag and fetches config from `/api/widget-config/[chatbotId]`.

## 7. Deployment
- Deploy Next.js to Vercel (recommended) or any Node.js host
- Ensure `public/widget.js` is in the repo/CDN
- Set environment variables in your host's dashboard
- Visitors embed: `<script src="https://YOUR_DOMAIN/widget.js" data-chatbot-id="CHATBOT_ID" async></script>`

## 8. Branding Checklist (verified)
- [x] Product name: **ByteBot**
- [x] Creator: **by ByteBrothers** (navbar logo badge, landing hero/footer, widget footer)
- [x] Default welcome message: `"Hi! I'm ByteBot. Ask me anything about this website!"`
- [x] Color palette: Neutral monochrome (`#FAFAFA` light, `#09090B` dark) + `#2563EB` accent
- [x] Typography: Plus Jakarta Sans + JetBrains Mono
- [x] No generic AI gradients/neon blobs
- [x] shadcn/ui primitives + Framer Motion transitions
- [x] Auth: Supabase Email/Password + Google OAuth, protected `/dashboard`
- [x] RLS policies on all DB tables
- [x] Vector search via `match_document_chunks` RPC
- [x] CORS-enabled public API endpoints
- [x] Shadow DOM widget with zero CSS conflicts

## 9. Roadmap / Known Gaps (for future iterations)
- [ ] Full RAG with reranking
- [ ] Message history persistence (chat_logs table)
- [ ] Multi-language support
- [ ] Analytics dashboard
- [ ] A/B theme testing
- [ ] Widget customization URL parameters

---
Generated: `README.md` at project root.