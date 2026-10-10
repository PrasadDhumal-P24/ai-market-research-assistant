import { useState } from "react";
import "./App.css";

function App() {
  const [stock, setStock] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [marketData, setMarketData] = useState(null);

  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);


  const searchStocks = async () => {
    if (!stock.trim()) {
      setMessage("Enter a stock name or symbol");
      return;
    }

    try {
      setSearching(true);
      setMessage("");
      setSearchResults([]);
      setSelectedAsset(null);
      setMarketData(null);

      const response = await fetch(
        `http://localhost:5000/api/market-search?keywords=${encodeURIComponent(stock.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Stock search failed");
        return;
      }

      setSearchResults(data.results || []);

      if (!data.results || data.results.length === 0) {
        setMessage("No matching stocks found");
      }
    } catch (error) {
      console.error("Stock search error:", error);
      setMessage("Could not connect to the backend");
    } finally {
      setSearching(false);
    }
  };


  const researchStock = async () => {
    if (!stock.trim()) {
      setMessage("Enter stock name or symbol");
      return;
    }

    try {
      setLoading(true);
      setMessage("");



      if (selectedAsset) {
        const marketSymbol = selectedAsset["1. symbol"];

        const marketResponse = await fetch(
          `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
        );

        const marketResult = await marketResponse.json();

        if (!marketResponse.ok) {
          setMarketData(null);
          setMessage(
            marketResult.message || "Failed to load market data"
          );
          return;
        }

        setMarketData(marketResult);
        setMessage(`Market data loaded for ${marketResult.symbol}`);
        return;
      }




      const response = await fetch("http://localhost:5000/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stock: stock,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      const marketSymbolMap = {
        RELIANCE: "RELIANCE.BSE",
      };

      const marketSymbol = marketSymbolMap[data.stock];

      if (!marketSymbol) {
        setMarketData(null);
        setMessage(
          `Stock validated, but market data mapping is not added for ${data.stock}`
        );
        return;
      }

      const marketResponse = await fetch(
        `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
      );

      const marketResult = await marketResponse.json();

      if (!marketResponse.ok) {
        setMarketData(null);
        setMessage(marketResult.message || "Failed to load market data");
        return;
      }

      setMarketData(marketResult);
      setMessage(`Market data loaded for ${marketResult.symbol}`);


    } catch (error) {
      setMessage("Backend connection failed");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <main className="container">
        <header className="header">
          <h1>AI Market Research Assistant</h1>
          <p>Research • Analyze • Learn</p>
        </header>

        <section className="search-section">
          <label htmlFor="stock">Search Stock</label>


          {searchResults.length > 0 && (
            <section className="status-card">
              <h2>Search Results</h2>

              {searchResults.map((asset) => (
                <button
                  key={`${asset["1. symbol"]}-${asset["2. name"]}`}
                  onClick={() => {
                    setSelectedAsset(asset);
                    setStock(asset["1. symbol"]);
                    setSearchResults([]);
                    setMessage(
                      `Selected: ${asset["2. name"]} (${asset["1. symbol"]})`
                    );
                  }}
                >
                  {asset["2. name"]} — {asset["1. symbol"]}
                  {" | "}
                  {asset["4. region"]}
                </button>
              ))}
            </section>
          )}


          <input
            id="stock"
            type="text"
            placeholder="Enter stock name or symbol"
            value={stock}
            onChange={(event) => {
              setStock(event.target.value);
              setSelectedAsset(null);
            }}
          />

          <button onClick={searchStocks} disabled={searching || loading}>
            {searching ? "Searching..." : "Search Stocks"}
          </button>

          <button onClick={researchStock} disabled={loading}>
            {loading ? "Researching..." : "Research Stock"}
          </button>
        </section>

        {message && (
          <section className="status-card">
            <h2>Research Status</h2>
            <p>{message}</p>
          </section>
        )}

        {marketData && (
          <section className="status-card">
            <h2>{marketData.symbol} — Market Data</h2>

            <p>Source: {marketData.source}</p>
            <p>Latest available date: {marketData.latestDate}</p>
            <p>Open: {marketData.latestData["1. open"]}</p>
            <p>High: {marketData.latestData["2. high"]}</p>
            <p>Low: {marketData.latestData["3. low"]}</p>
            <p>Close: {marketData.latestData["4. close"]}</p>
            <p>Volume: {marketData.latestData["5. volume"]}</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;