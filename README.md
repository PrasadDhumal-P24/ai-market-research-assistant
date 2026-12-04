# AI Market Research Assistant

A responsive market research workspace for exploring stock data, reviewing historical prices, viewing basic technical indicators, managing scheduled research watchlists, and practising trades with virtual money.

> **Educational use only.** Market data and indicators are provided for learning and exploration. This project does not provide investment advice or buy/sell recommendations.

## Features

- **Stock discovery:** Search for stocks and symbols using Alpha Vantage Symbol Search.
- **Market data:** Retrieve daily historical price data and the latest available trading-day values.
- **Company overview:** Display company profile information such as exchange, sector, industry, and selected financial metrics.
- **Historical chart:** Visualize recent closing-price history.
- **Technical analysis:** Calculate and compare the latest close with a 5-day simple moving average (SMA).
- **Research automation:** Maintain an active stock watchlist, manually run research, and review saved research history.
- **Paper trading simulator:** Practise buy/sell transactions using a virtual starting balance of ₹1,00,000. Portfolio holdings and transaction history are stored in the browser using localStorage.
- **Responsive interface:** Dashboard layout designed for desktop and mobile screens.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, JavaScript, CSS |
| Charts | Recharts 3 |
| Backend | Node.js, Express 5 |
| Market data | Alpha Vantage API |
| Automation | node-cron |
| Local research storage | JSON files |
| Browser-side paper trading storage | localStorage |

## Project Structure

```text
ai-market-research-assistant/
├── Backend/
│   ├── server.js
│   ├── package.json
│   ├── research-watchlist.json
│   └── research-history.json
├── Frontend/
│   └── my-react-app/
│       ├── public/
│       ├── src/
│       │   ├── Components/
│       │   ├── App.jsx
│       │   ├── App.css
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- An Alpha Vantage API key

### 1. Clone the repository

```bash
git clone https://github.com/PrasadDhumal-P24/ai-market-research-assistant.git
cd ai-market-research-assistant
```

### 2. Configure and start the backend

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` directory:

```env
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
PORT=5000
```

Start the backend:

```bash
npm start
```

The API runs at `http://localhost:5000`.

Health check: `http://localhost:5000/api/health`

### 3. Start the frontend

Open a second terminal:

```bash
cd Frontend/my-react-app
npm install
npm run dev
```

Vite will print the local development URL in the terminal (typically `http://localhost:5173`).

## Backend API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend availability |
| POST | `/api/research` | Validate a supported stock or index |
| GET | `/api/market-search?keywords={query}` | Search market symbols |
| GET | `/api/market-data?symbol={symbol}` | Fetch daily historical market data |
| GET | `/api/company-overview?symbol={symbol}` | Fetch company overview |
| POST | `/api/automation/run` | Run watchlist research manually |
| GET | `/api/automation/history` | Read saved research history |
| GET | `/api/automation/watchlist` | Read the active watchlist |
| POST | `/api/automation/watchlist` | Add a symbol to the watchlist |
| DELETE | `/api/automation/watchlist/:symbol` | Stop automation for a symbol |

### Example requests

Health check:

```http
GET http://localhost:5000/api/health
```

Search symbols:

```http
GET http://localhost:5000/api/market-search?keywords=Reliance
```

Fetch market data:

```http
GET http://localhost:5000/api/market-data?symbol=RELIANCE.BSE
```

## Configuration and Deployment Notes

- Keep API keys in environment variables. Do not commit `.env` files or expose API keys in frontend code.
- The frontend currently calls the backend using `http://localhost:5000`. Before deploying the frontend, replace these development URLs with a configurable production API base URL and set that value in the Vite environment.
- The backend currently reads and writes `research-watchlist.json` and `research-history.json`, and schedules jobs with `node-cron`.
- **Serverless hosting limitation:** Vercel Functions do not provide durable local filesystem storage, and an in-process `node-cron` task is not a reliable scheduler in a serverless deployment. The current JSON-backed automation and scheduled jobs therefore need a persistent Node.js host or a storage/scheduler adaptation before they can be considered production-ready on Vercel.
- The project can be run locally using the steps above. Confirm the live API and automation behavior after choosing and configuring the deployment environment.

## Data Source

Market search, daily price history, and company overview data are retrieved from [Alpha Vantage](https://www.alphavantage.co/). Availability and request limits depend on the API plan.

## Disclaimer

This project is built for educational and demonstration purposes. Paper trading uses virtual funds and does not place real orders. Market information may be delayed, incomplete, or subject to provider limits. Always verify financial information independently.

## Author

**Prasad Dhumal**

- GitHub: [PrasadDhumal-P24](https://github.com/PrasadDhumal-P24)
- Repository: [AI Market Research Assistant](https://github.com/PrasadDhumal-P24/ai-market-research-assistant)
