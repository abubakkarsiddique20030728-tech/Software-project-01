# Sprout Market

A simple grocery shopping website built with React, Node.js, Express, and MongoDB.

## Run locally

1. Install the client dependencies:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

2. Install and run the API in a second terminal:

   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

3. Start MongoDB locally, or replace `MONGODB_URI` in `server/.env` with a MongoDB Atlas connection string.

The client runs at `http://localhost:5173` and the API runs at `http://localhost:4000/api`.

The client defaults to that local API URL. For a deployed API, create `client/.env` and set `VITE_API_URL` to its `/api` URL before building the client.

Product images use remote Unsplash image URLs. The UI falls back to the same seed catalog when MongoDB is not available, so the client can still be previewed independently.
