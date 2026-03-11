# Personal Finance Tracker

A full-stack web application that helps users manage their personal finances by tracking income and expenses and visualizing spending patterns.

The application provides a clean dashboard where users can monitor their financial activity and gain insights into where their money goes.

---

## Features

- User authentication (JWT based)
- Add, edit, and delete financial transactions
- Dashboard showing total income, expenses, and balance
- Category-based spending donut chart
- Spending insights based on category distribution
- Transaction history with filtering by type and category
- Export transactions as CSV

---

## Tech Stack

**Frontend**
- React 18 (Vite)
- TailwindCSS
- Chart.js + react-chartjs-2
- React Router v6
- Axios

**Backend**
- Node.js + Express.js
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing

---

## Project Structure

```
finance-tracker/
├── client/                 # React frontend
│   └── src/
│       ├── components/     # Layout, shared UI
│       ├── pages/          # Dashboard, History, AddTransaction, Login, Register
│       ├── services/       # API calls
│       ├── context/        # Auth state
│       └── utils/          # Formatting helpers
│
└── server/                 # Node.js backend
    ├── controllers/        # Route logic
    ├── models/             # Mongoose schemas
    ├── routes/             # Express routers
    ├── middleware/         # JWT auth guard
    └── server.js
```

---

## Getting Started

**Prerequisites:** Node.js 18+, a MongoDB connection (Atlas free tier works great)

### 1. Clone the repo

```bash
git clone <repo-url>
cd finance-tracker
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Set up the frontend

```bash
cd client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to `http://localhost:5000`.

---

## Environment Variables

Create a `.env` file inside the `server/` folder:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/finance-tracker
JWT_SECRET=your_super_secret_key_here
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/transactions` | List transactions (filterable) |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/transactions/summary` | Dashboard summary + insights |

---

## Deployment

**Frontend → Vercel**
- Set the root directory to `client`
- Build command: `npm run build`
- Output directory: `dist`

**Backend → Render**
- Set the root directory to `server`
- Start command: `node server.js`
- Add environment variables in the Render dashboard

---

## Future Improvements

- Budget tracking with monthly limits per category
- Recurring transaction support
- Monthly trend chart (bar chart over time)
- Dark/light mode toggle
- Mobile-optimized responsive layout
- Bank API integration (Plaid)

---

## Author

Built as a personal project to practice full-stack web development using the MERN stack, with a focus on clean architecture and real-world features like JWT auth, data visualization, and CSV export.
