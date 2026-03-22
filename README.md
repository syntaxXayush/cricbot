# 🏏 CricBot — IPL 2026 Expert Chatbot

A purpose-built AI chatbot for IPL 2026, built with Next.js and Google Gemini.

## Why IPL 2026?

Cricket is religion in India, and IPL is the pinnacle of it. I wanted to build something that cricket fans would actually want to use daily — not a generic Q&A bot, but a passionate cricket expert that talks like a fan. The 2026 season is live right now, so the timing made it feel real and urgent.

## What it does

- Answers anything about IPL 2026: squads, auction prices, trades, schedules, team analysis
- Has a stadium-night themed UI built specifically for the cricket context
- Feels like talking to a cricket-obsessed friend, not a search engine
- Quick-access chips for the most common questions
- Suggested questions on the empty state to guide new users

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: Google Gemini via Generative Language API
- **Styling**: Pure CSS — custom IPL stadium dark theme
- **Deployment**: Vercel

## Run Locally

```bash
# 1. Clone and install
npm install

# 2. Add your API key
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY
# Optional (for latest official team account photos):
# INSTAGRAM_GRAPH_TOKEN=your_meta_graph_token
# INSTAGRAM_BUSINESS_ACCOUNT_ID=your_instagram_business_account_id
# X_BEARER_TOKEN=your_x_bearer_token

# 3. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push to GitHub
2. Import into [Vercel](https://vercel.com)
3. Add environment variable: `GEMINI_API_KEY`
4. Deploy!

## Design Decisions

- **Dark stadium theme**: Makes it feel purpose-built for cricket, not a generic chat UI
- **Gold & blue palette**: IPL trophy colors, creates atmosphere
- **Quick chips**: Most users ask the same 5 questions — make it one click
- **Empty state cards**: Guides first-time users, reduces friction
- **Typing indicator**: Cricket ball bounce animation while bot is thinking

## Official Team Media (Optional)

To fetch latest team images from official social accounts instead of generated visuals, configure:

- `INSTAGRAM_GRAPH_TOKEN`
- `INSTAGRAM_BUSINESS_ACCOUNT_ID`
- `X_BEARER_TOKEN`

When these are set, the bot tries:

1. Instagram Graph API latest media from official team account
2. X API latest tweet image from official team account
3. Official website metadata image
4. Team website logo fallback
# cricbot
