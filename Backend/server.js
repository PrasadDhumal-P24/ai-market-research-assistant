require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const supportedAssets = [
  "NIFTY",
  "BANKNIFTY",
  "TCS",
  "INFY",
  "INFOSYS",
  "HDFCBANK",
  "HDFC BANK",
  "RELIANCE",
  "TATAMOTORS",
  "TATA MOTORS",
];

app.get("/api/health", (req, res) => {
  res.json({
    message: "Backend connected successfully",
  });
});

app.post("/api/research", (req, res) => {
  const { stock } = req.body;

  if (!stock || !stock.trim()) {
    return res.status(400).json({
      message: "Enter stock name or symbol",
    });
  }

  const normalizedStock = stock.trim().toUpperCase();

  if (!supportedAssets.includes(normalizedStock)) {
    return res.status(404).json({
      message: "Stock or market index is not supported yet",
    });
  }

  res.json({
    message: "Asset validated successfully",
    stock: normalizedStock,
  });
});


app.get("/api/market-search", async (req, res) => {
  const keywords = req.query.keywords?.trim();

  if (!keywords) {
    return res.status(400).json({
      message: "Enter a stock name or symbol",
    });
  }

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      message: "Market data API key is not configured",
    });
  }

  try {
    const url = new URL("https://www.alphavantage.co/query");

    url.searchParams.set("function", "SYMBOL_SEARCH");
    url.searchParams.set("keywords", keywords);
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.Note || data.Information || data["Error Message"]) {
      return res.status(502).json({
        message:
          data.Note ||
          data.Information ||
          data["Error Message"] ||
          "Market data provider request failed",
      });
    }

    res.json({
      source: "Alpha Vantage",
      searchedFor: keywords,
      results: data.bestMatches || [],
    });
  } catch (error) {
    console.error("Market search error:", error.message);

    res.status(502).json({
      message: "Could not connect to market data provider",
    });
  }
});


app.get("/api/market-data", async (req, res) => {
  // console.log("MARKET DATA HANDLER HIT");
  const symbol = req.query.symbol?.trim();

  if (!symbol) {
    return res.status(400).json({
      message: "Enter a stock symbol",
    });
  }

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      message: "Market data API key is not configured",
    });
  }

  try {
    const url = new URL("https://www.alphavantage.co/query");

    url.searchParams.set("function", "TIME_SERIES_DAILY");
    url.searchParams.set("symbol", symbol);
    url.searchParams.set("outputsize", "compact");
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.Note ||
      data.Information || data["Error Message"]) {
      return res.status(502).json({
        message:
          data.Note ||
          data.Information ||
          data["Error Message"] ||
          "Market data provider request failed",
      });
    }

    const timeSeries = data["Time Series (Daily)"];

    if (!timeSeries) {
      return res.status(502).json({
        message: "Historical market data is unavailable",
      });
    }

    const latestDate = Object.keys(timeSeries).sort().reverse()[0];

    res.json({
      source: "Alpha Vantage",
      symbol: data["Meta Data"]?.["2. Symbol"] || symbol,
      lastRefreshed: data["Meta Data"]?.["3. Last Refreshed"],
      latestDate,
      latestData: timeSeries[latestDate],
      historicalData: timeSeries,
    });
  } catch (error) {
    console.error("Market data error:", error.message);

    res.status(502).json({
      message: "Could not connect to market data provider",
    });
  }
});


const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});