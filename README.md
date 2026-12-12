# Verbvo: service

Website, accounts, dashboard, admin and the translation API. Next.js, MongoDB, Better Auth and Claude.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `BETTER_AUTH_SECRET` and `ANTHROPIC_API_KEY`.
3. `npm run dev`, then open http://localhost:3200

## Make yourself an admin

Sign up on the site, then run:

    npm run make-admin -- you@example.com

## Translation API

    POST /api/v1/translate
    Authorization: Bearer vb_sk_…

    { "to": "fr", "content": ["Add to cart"] }

    -> { "translations": ["Ajouter au panier"], "wordsUsed": 3, "limitReached": false }

- Up to 100 strings and 20,000 characters per request.
- Text translated before is reused and not counted.
- Over the monthly word limit, new text comes back in the original language.
