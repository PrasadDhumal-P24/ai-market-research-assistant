require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());


function isValidText(value, maxLength = 80) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}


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
  const stock = req.body?.stock;

  if (!isValidText(stock)) {
    return res.status(400).json({
      message: "Enter a valid stock name or symbol (max 80 characters)",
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

  const keywords = req.query.keywords;

  if (!isValidText(keywords)) {
    return res.status(400).json({
      message: "Enter search keywords (1-80 characters)",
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
  const symbol = req.query.symbol;

  if (
    !isValidText(symbol, 30) ||
    !/^[A-Za-z0-9.^_-]+$/.test(symbol.trim())
  ) {
    return res.status(400).json({
      message: "Enter a valid market symbol",
    });
  }

  const normalizedSymbol = symbol.trim().toUpperCase();



  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      message: "Market data API key is not configured",
    });
  }

  try {
    const url = new URL("https://www.alphavantage.co/query");

    url.searchParams.set("function", "TIME_SERIES_DAILY");
    url.searchParams.set("symbol", normalizedSymbol);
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

    const watchlist = loadWatchlist();

    if (!watchlist.includes(normalizedSymbol)) {
      watchlist.push(normalizedSymbol);
      saveWatchlist(watchlist);
    }

    res.json({
      source: "Alpha Vantage",
      symbol: data["Meta Data"]?.["2. Symbol"] || normalizedSymbol,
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



app.get("/api/company-overview", async (req, res) => {

  const symbol = req.query.symbol;

  if (
    !isValidText(symbol, 30) ||
    !/^[A-Za-z0-9.^_-]+$/.test(symbol.trim())
  ) {
    return res.status(400).json({
      message: "Enter a valid market symbol",
    });
  }

  const normalizedSymbol = symbol.trim().toUpperCase();


  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      message: "Market data API key is not configured",
    });
  }

  try {
    const url = new URL("https://www.alphavantage.co/query");

    url.searchParams.set("function", "OVERVIEW");
    url.searchParams.set("symbol", normalizedSymbol);
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.Note || data.Information || data["Error Message"]) {
      return res.status(502).json({
        message:
          data.Note ||
          data.Information ||
          data["Error Message"] ||
          "Company overview request failed",
      });
    }

    if (!data.Symbol) {
      return res.status(404).json({
        message: "Company overview is unavailable for this symbol",
      });
    }

    res.json({
      source: "Alpha Vantage",
      symbol: data.Symbol || normalizedSymbol,
      companyName: data.Name || "Not available",
      description: data.Description || "Not available",
      exchange: data.Exchange || "Not available",
      currency: data.Currency || "Not available",
      country: data.Country || "Not available",
      sector: data.Sector || "Not available",
      industry: data.Industry || "Not available",
      marketCapitalization: data.MarketCapitalization || null,
      peRatio: data.PERatio || null,
      eps: data.EPS || null,
      revenueTTM: data.RevenueTTM || null,
      fiftyTwoWeekHigh: data["52WeekHigh"] || null,
      fiftyTwoWeekLow: data["52WeekLow"] || null,
    });
  } catch (error) {
    console.error("Company overview error:", error.message);

    res.status(502).json({
      message: "Could not connect to market data provider",
    });
  }
});



const researchHistoryPath = path.join(
  __dirname,
  "research-history.json"
);




const watchlistPath = path.join(__dirname, "research-watchlist.json");

function loadWatchlist() {
  try {
    if (!fs.existsSync(watchlistPath)) {
      return [];
    }

    const data = JSON.parse(
      fs.readFileSync(watchlistPath, "utf8")
    );

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Watchlist read error:", error.message);
    return [];
  }
}

function saveWatchlist(watchlist) {
  fs.writeFileSync(
    watchlistPath,
    JSON.stringify(watchlist, null, 2)
  );
}

async function runScheduledResearch() {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  const watchlistPath = path.join(__dirname, "research-watchlist.json");

  if (!apiKey) {
    console.error("Automation failed: API key is missing.");
    return {
      ok: false,
      message: "API key is missing.",
    };
  }

  try {
    // Step 1: Read watchlist
    if (!fs.existsSync(watchlistPath)) {
      return {
        ok: false,
        message: "Watchlist file not found.",
      };
    }

    const watchlist = JSON.parse(
      fs.readFileSync(watchlistPath, "utf8")
    );

    if (!Array.isArray(watchlist) || watchlist.length === 0) {
      return {
        ok: false,
        message: "Watchlist is empty or invalid.",
      };
    }

    const symbols = [
      ...new Set(
        watchlist
          .filter((symbol) => typeof symbol === "string")
          .map((symbol) => symbol.trim().toUpperCase())
          .filter(Boolean)
      ),
    ];

    // Step 2: Read existing history
    let history = [];

    if (fs.existsSync(researchHistoryPath)) {
      history = JSON.parse(
        fs.readFileSync(researchHistoryPath, "utf8")
      );

      if (!Array.isArray(history)) {
        throw new Error("Research history must be an array.");
      }
    }

    const saved = [];
    const failed = [];

    function wait(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    // Step 3: Research each watchlist stock
    for (const symbol of symbols) {
      await wait(1200);
      try {
        const url = new URL(
          "https://www.alphavantage.co/query"
        );

        url.searchParams.set("function", "TIME_SERIES_DAILY");
        url.searchParams.set("symbol", symbol);
        url.searchParams.set("outputsize", "compact");
        url.searchParams.set("apikey", apiKey);

        const response = await fetch(url);
        const data = await response.json();

        if (
          !response.ok ||
          data.Note ||
          data.Information ||
          data["Error Message"] ||
          !data["Time Series (Daily)"]
        ) {
          const reason =
            data.Note ||
            data.Information ||
            data["Error Message"] ||
            "Market data unavailable";

          failed.push({ symbol, reason });

          console.error(
            `Scheduled research failed for ${symbol}:`,
            reason
          );

          // Stop if the API reports a usage limit or restriction.
          if (data.Note || data.Information) {
            break;
          }

          continue;
        }

        // Step 4: Find latest available trading date
        const timeSeries = data["Time Series (Daily)"];
        const latestDate = Object.keys(timeSeries).sort().reverse()[0];

        // Step 5: Save this stock's history
        history.push({
          symbol,
          savedAt: new Date().toISOString(),
          latestDate,
          latestData: timeSeries[latestDate],
        });

        fs.writeFileSync(
          researchHistoryPath,
          JSON.stringify(history, null, 2)
        );

        saved.push(symbol);

        console.log(
          `Scheduled research saved successfully for ${symbol}.`
        );
      } catch (error) {
        failed.push({
          symbol,
          reason: error.message,
        });

        console.error(
          `Research error for ${symbol}:`,
          error.message
        );
      }
    }

    return {
      ok: failed.length === 0 && saved.length > 0,
      message:
        saved.length > 0
          ? "Watchlist automation finished."
          : "No stock data was saved.",
      saved,
      failed,
    };
  } catch (error) {
    console.error("Scheduled research error:", error.message);

    return {
      ok: false,
      message: error.message,
    };
  }
}


cron.schedule(
  "0 9 * * 1-5",
  runScheduledResearch,
  { timezone: "Asia/Kolkata" }
);



const PORT = process.env.PORT || 5000;

app.post("/api/automation/run", async (req, res) => {
  const result = await runScheduledResearch();

  res.status(result.ok ? 200 : 502).json(result);
});

app.get("/api/automation/history", (req, res) => {
  try {
    if (!fs.existsSync(researchHistoryPath)) {
      return res.json({
        count: 0,
        history: [],
      });
    }

    const history = JSON.parse(
      fs.readFileSync(researchHistoryPath, "utf8")
    );

    if (!Array.isArray(history)) {
      return res.status(500).json({
        message: "Research history data is invalid",
      });
    }

    res.json({
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("History retrieval error:", error.message);

    res.status(500).json({
      message: "Could not read research history",
    });
  }
});

app.get("/api/automation/watchlist", (req, res) => {
  res.json({
    watchlist: loadWatchlist(),
  });
});

app.post("/api/automation/watchlist", (req, res) => {
  const symbol = req.body?.symbol;

  if (
    !isValidText(symbol, 30) ||
    !/^[A-Za-z0-9.^_-]+$/.test(symbol.trim())
  ) {
    return res.status(400).json({
      message: "Enter a valid market symbol",
    });
  }

  const normalizedSymbol = symbol.trim().toUpperCase();
  const watchlist = loadWatchlist();

  if (watchlist.includes(normalizedSymbol)) {
    return res.json({
      message: "Stock is already in the watchlist",
      watchlist,
    });
  }

  watchlist.push(normalizedSymbol);
  saveWatchlist(watchlist);

  res.status(201).json({
    message: "Stock added to automation watchlist",
    watchlist,
  });
});


app.delete("/api/automation/watchlist/:symbol", (req, res) => {
  try {
    const requestedSymbol = String(req.params.symbol || "").trim();

    if (!requestedSymbol || !/^[A-Za-z0-9.^_-]+$/.test(requestedSymbol)) {
      return res.status(400).json({ message: "Enter a valid market symbol" });
    }

    const currentWatchlist = loadWatchlist();
    const updatedWatchlist = currentWatchlist.filter(
      (item) => String(item).trim().toUpperCase() !== requestedSymbol.toUpperCase()
    );

    if (updatedWatchlist.length === currentWatchlist.length) {
      return res.status(404).json({ message: "Stock was not found in the active watchlist" });
    }

    // Use the same file path and JSON format as your existing watchlist save logic.
    fs.writeFileSync(watchlistPath, JSON.stringify(updatedWatchlist, null, 2), "utf8");

    return res.json({
      message: `Automation stopped for ${requestedSymbol}. Saved history was preserved.`,
      watchlist: updatedWatchlist,
    });
  } catch (error) {
    console.error("Watchlist removal error:", error.message);
    return res.status(500).json({ message: "Could not stop automation for this stock" });
  }
});


app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
});