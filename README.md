# Ledge

A full-stack web app for tracking personal income and expenses, with a spending breakdown dashboard and transaction history.

---

## Features

- JWT-based user authentication
- Add, edit, and delete transactions
- Dashboard with income / expense / balance summary
- Spending breakdown by category (donut chart)
- Auto-generated spending insights
- Transaction history with type and category filters
- Export transactions as CSV

---

## Tech Stack

| Layer | Tools |
|-------|-------|
| Frontend | React 18 (Vite), TailwindCSS, Chart.js, React Router v6, Axios |
| Backend | Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs |

---

## Project Structure

```
ledge/
├── client/               # React frontend
│   └── src/
│       ├── components/   # Layout
│       ├── pages/        # Dashboard, History, AddTransaction, Login, Register
│       ├── services/     # API calls
│       ├── context/      # Auth state
│       └── utils/        # Formatting helpers
│
└── server/               # Express backend
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    └── server.js
```

---

## Getting Started

**Prerequisites:** Node.js 18+, MongoDB (Atlas free tier works)

```bash
# 1. Clone the repo
git clone <repo-url> && cd ledge

# 2. Backend setup
cd server
npm install
cp .env.example .env   # fill in your values
npm run dev

# 3. Frontend setup (separate terminal)
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies API calls to `http://localhost:5000`.

---

## Environment Variables

Create `server/.env`:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ledge
JWT_SECRET=your_secret_key_here
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## API Reference

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/transactions` | List (filterable) |
| POST | `/api/transactions` | Create |
| PUT | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete |
| GET | `/api/transactions/summary` | Dashboard data |

---

## Deployment

- **Frontend → Vercel**: root dir `client`, build cmd `npm run build`, output `dist`
- **Backend → Render**: root dir `server`, start cmd `node server.js`, add env vars in dashboard
