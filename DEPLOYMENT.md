# TaskFlow deployment settings

## Vercel frontend

Set the Vercel project root directory to `frontend`. Configure `BACKEND_URL` for Production (and Preview if needed) with the Render service origin, for example `https://taskflow-api.onrender.com`. Next.js proxies browser requests from `/api/*` to the backend, keeping the authentication cookie on the frontend's origin.

## Render backend

Set `FRONTEND_URL` to the exact Vercel origin. Configure `DATABASE_URL`, `JWT_SECRET`, and `GSTIN_API_KEY` in Render's environment settings. Keep `COOKIE_DOMAIN` unset when using separate Vercel and Render domains; a backend-domain cookie cannot be set on the Vercel frontend.

GST verification requires a valid GSTIN API key with lookup access. If verification fails, Render logs now show the provider HTTP status and a sanitized error; invalid keys, depleted credits, rate limits, and provider outages return different actionable messages. The application never logs or returns the API key.

The frontend API client uses same-origin `/api` requests. Avoid overriding it with a public cross-origin API URL in production. The legacy `NEXT_PUBLIC_API_URL` is only used as a fallback for selecting the rewrite destination when `BACKEND_URL` is absent.
