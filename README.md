# Spotify Music Player

Improved Spotify preview player with lyrics, shuffle, queue, keyboard controls.

## Features
- Search Spotify tracks (debounced)
- 30s previews with cover art
- Real lyrics (lyrics.ovh)
- Shuffle/Next/Prev queue
- Keyboard: Space play/pause, ←/→ next/prev, Enter search
- Loading states, error handling
- Secure backend (CORS, rate limit, validation)

## Setup
1. Copy `.env.example` to `.env`:
```
CLIENT_ID=your_spotify_app_client_id
CLIENT_SECRET=your_spotify_app_client_secret
```
[Get from Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

2. Install:
```bash
npm install
```

3. Run:
```bash
npm run dev  # Development with nodemon
# or
npm start    # Production
```

4. Open http://localhost:8888

## API Endpoints
- `GET /search?q=query` - Spotify tracks
- `GET /lyrics?track=...&artist=...` - Lyrics
- `GET /health` - Status

## Improvements Made
- Backend security (helmet/CORS/rate-limit/validation)
- Frontend refactor (single queue, no dup listeners)
- UX: Debounce, loading, keyboard, ARIA
- Real lyrics API
- Better errors/packaging

Built with Express + Vanilla JS + Spotify API.

