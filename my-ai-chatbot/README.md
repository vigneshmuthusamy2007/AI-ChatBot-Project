# My AI Chatbot

A beginner-friendly AI chatbot built with React + Vite and Node.js + Express using the OpenAI Responses API.

## Requirements

- Node.js 20+ (LTS recommended)
- An OpenAI API key with API access and billing configured
- VS Code (recommended)

## 1. Configure the backend

Open a terminal in this project folder:

```bash
cd backend
cp .env.example .env
```

On Windows PowerShell, `copy .env.example .env` also works.

Edit `backend/.env` and add your API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4.1-mini
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
```

Never put the OpenAI API key in the frontend or commit the `.env` file to Git.

## 2. Install dependencies

Open terminal 1:

```bash
cd backend
npm install
npm run dev
```

Open terminal 2 from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## 3. Test

Try:
- Hello!
- Explain artificial intelligence in simple words.
- Can you explain your previous answer with an example?

The backend sends the recent conversation messages to the model so follow-up questions have context.

## Project structure

```text
my-ai-chatbot/
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── .gitignore
└── README.md
```

## Deploying

### Backend (Render)

1. Push this repository to GitHub.
2. Create a Render Web Service connected to the repository.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `npm start`.
6. Add environment variables:
   - `OPENAI_API_KEY`: your secret API key
   - `OPENAI_MODEL`: `gpt-4.1-mini` (or another model available to your API project)
   - `FRONTEND_ORIGIN`: your deployed frontend origin, e.g. `https://your-app.vercel.app`
   - `PORT`: usually supplied automatically by Render; it is safe to omit.

### Frontend (Vercel)

1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Add environment variable `VITE_API_URL` with your Render backend URL, e.g. `https://your-api.onrender.com`.
4. Deploy.

After deploying the frontend, update the backend's `FRONTEND_ORIGIN` value to the exact Vercel origin and redeploy/restart the backend.

## Important production notes

This is a learning starter, not a production-hardened service. Before allowing public users, add authentication, server-side rate limiting and per-user quotas, abuse monitoring, stronger input controls, and a privacy/data-retention policy. The browser's local storage is not a secure or shared database. Anyone who can access the public API endpoint may otherwise attempt to use your server's API quota.

API usage is billed separately from a ChatGPT subscription. Model availability can vary by API project; change `OPENAI_MODEL` to a model your project can access.

## Useful commands

Backend:

```bash
cd backend
npm install
npm run dev
npm start
```

Frontend:

```bash
cd frontend
npm install
npm run dev
npm run build
npm run preview
```
