// The combined Next.js launch keeps PORT for the frontend and uses api.mjs directly.
process.env.API_PORT = process.env.PORT || '4000';
process.env.API_HOST = '0.0.0.0';
await import('./api.mjs');
