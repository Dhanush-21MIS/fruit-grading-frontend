# FruitGrade Frontend

React + Vite web interface for the Fruit Grading deep learning API.

## Features

- Drag-and-drop or click-to-upload fruit image input (JPG, JPEG, PNG, up to 10 MB)
- Live backend health status indicator (`GET /health`)
- Ensemble fruit classification, quality grading, and per-model breakdown
- Displays all 8 supported fruits (Apple, Banana, Grape, Guava, Lime, Mango, Orange, Pomegranate)

## Local Setup

```bash
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` to point to the backend (defaults to `http://localhost:8000` when unset).

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build
