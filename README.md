# StructTube (MERN Stack Landing Page)

StructTube turns long YouTube lectures into structured learning: smart chapters, notes, quizzes, flashcards, and progress tracking.

## Folder Structure

```text
yt-prop/
├── package.json                  # Root scripts
├── client/                       # React + Vite + TypeScript + Tailwind v4 + Framer Motion
│   ├── index.html
│   ├── public/images/lecture-still.png
│   └── src/
│       ├── index.css             # Lavender design tokens (@theme inline)
│       ├── App.tsx
│       ├── data/landingData.ts
│       ├── lib/api.ts
│       ├── lib/utils.ts
│       ├── types/landing.ts
│       └── components/
│           ├── ui/button.tsx
│           └── landing/
│               ├── auth-modal.tsx
│               ├── benefits.tsx
│               ├── course-marquee.tsx
│               ├── dashboard-preview.tsx
│               ├── features.tsx
│               ├── final-cta.tsx
│               ├── footer.tsx
│               ├── hero.tsx
│               ├── how-it-works.tsx
│               ├── logo.tsx
│               ├── navbar.tsx
│               ├── problems.tsx
│               ├── reveal.tsx
│               ├── section-heading.tsx
│               └── workspace-showcase.tsx
└── server/                       # Node.js + Express + MongoDB (Mongoose)
    ├── .env.example
    └── src/
        ├── server.js
        ├── app.js
        ├── config/db.js
        ├── models/
        │   ├── User.js
        │   └── LectureRequest.js
        ├── controllers/
        │   ├── landingController.js
        │   ├── authController.js
        │   └── lectureController.js
        ├── routes/
        │   ├── landingRoutes.js
        │   ├── authRoutes.js
        │   └── lectureRoutes.js
        └── middleware/errorHandler.js
```

## Quick Start

1. Install dependencies for both frontend and backend:
   ```bash
   npm run install:all
   ```

2. (Optional) Configure MongoDB by copying `server/.env.example` to `server/.env`. If MongoDB is not running locally, the API gracefully falls back to in-memory storage so every form and modal still works.

3. Start the Express API server:
   ```bash
   npm run dev:server
   ```

4. Start the React frontend dev server in another terminal:
   ```bash
   npm run dev:client
   ```

5. Open `http://localhost:5173`.
