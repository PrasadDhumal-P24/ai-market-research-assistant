// import { useState } from "react";
// import "./App.css";
// import TechnicalAnalysis from "./Components/TechnicalAnalysis";
// import MarketSummary from "./Components/MarketSummary";
// import HistoricalChart from "./Components/HistoricalChart";
// import PaperTrading from "./Components/PaperTrading";
// import AutomationDashboard from "./Components/AutomationDashboard";

// function App() {
//   const [stock, setStock] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [marketData, setMarketData] = useState(null);

//   const [searchResults, setSearchResults] = useState([]);
//   const [searching, setSearching] = useState(false);
//   const [selectedAsset, setSelectedAsset] = useState(null);
//   const [companyProfile, setCompanyProfile] = useState(null);



//   const searchStocks = async () => {
//     if (!stock.trim()) {
//       setMessage("Enter a stock name or symbol");
//       return;
//     }

//     try {
//       setSearching(true);
//       setMessage("");
//       setSearchResults([]);
//       setSelectedAsset(null);
//       setCompanyProfile(null);
//       setMarketData(null);

//       const response = await fetch(
//         `http://localhost:5000/api/market-search?keywords=${encodeURIComponent(stock.trim())}`
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         setMessage(data.message || "Stock search failed");
//         return;
//       }

//       setSearchResults(data.results || []);

//       if (!data.results || data.results.length === 0) {
//         setMessage("No matching stocks found");
//       }
//     } catch (error) {
//       console.error("Stock search error:", error);
//       setMessage("Could not connect to the backend");
//     } finally {
//       setSearching(false);
//     }
//   };


//   const researchStock = async () => {
//     if (!stock.trim()) {
//       setMessage("Enter stock name or symbol");
//       return;
//     }

//     try {
//       setLoading(true);
//       setMessage("");



//       if (selectedAsset) {
//         const marketSymbol = selectedAsset["1. symbol"];

//         const marketResponse = await fetch(
//           `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
//         );

//         const marketResult = await marketResponse.json();

//         if (!marketResponse.ok) {
//           setMarketData(null);
//           setMessage(
//             marketResult.message || "Failed to load market data"
//           );
//           return;
//         }

//         setMarketData(marketResult);
//         setMessage(`Market data loaded for ${marketResult.symbol}`);
//         return;
//       }




//       const response = await fetch("http://localhost:5000/api/research", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           stock: stock,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         setMessage(data.message);
//         return;
//       }

//       const marketSymbolMap = {
//         RELIANCE: "RELIANCE.BSE",
//       };

//       const marketSymbol = marketSymbolMap[data.stock];

//       if (!marketSymbol) {
//         setMarketData(null);
//         setMessage(
//           `Stock validated, but market data mapping is not added for ${data.stock}`
//         );
//         return;
//       }

//       const marketResponse = await fetch(
//         `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
//       );

//       const marketResult = await marketResponse.json();

//       if (!marketResponse.ok) {
//         setMarketData(null);
//         setMessage(marketResult.message || "Failed to load market data");
//         return;
//       }

//       setMarketData(marketResult);
//       setMessage(`Market data loaded for ${marketResult.symbol}`);


//     } catch (error) {
//       setMessage("Backend connection failed");
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const chartData = marketData?.historicalData
//     ? Object.entries(marketData.historicalData)
//       .map(([date, values]) => ({
//         date,
//         close: Number(values["4. close"]),
//       }))
//       .sort((a, b) => a.date.localeCompare(b.date))
//       .slice(-30)
//     : [];


//   const validClosingPrices = chartData
//     .map((day) => day.close)
//     .filter((price) => Number.isFinite(price));

//   const sma5 =
//     validClosingPrices.length >= 5
//       ? chartData
//         .slice(-5)
//         .reduce((total, day) => total + day.close, 0) / 5
//       : null;

//   const latestClose =
//     chartData.length > 0
//       ? chartData[chartData.length - 1].close
//       : null;

//   return (
//     <div className="app dashboard-layout">
//       <aside className="sidebar">

//         <a className="brand" href="#home">
//           <span className="brand-icon" aria-hidden="true">
//             ↗
//           </span>

//           <span className="brand-text">
//             <strong>AI Market</strong>
//             <small>Research Assistant</small>
//           </span>
//         </a>

//         <nav className="sidebar-nav" aria-label="Main navigation">
//           <a className="nav-link active" href="#home">⌂ <span>Overview</span></a>
//           <a className="nav-link" href="#research">⌕ <span>Research</span></a>
//           <a className="nav-link" href="#automation">↗ <span>Automation</span></a>
//           <a className="nav-link" href="#paper-trading">▤ <span>Paper Trading</span></a>
//         </nav>

//         <div className="sidebar-footer">
//           <span className="connection-dot" />
//           <div>
//             <strong>Research workspace</strong>
//             <small>Market data & analysis</small>
//           </div>
//         </div>
//       </aside>

//       <main className="dashboard-main" id="home">
//         <header className="topbar">
//           <div>
//             <p className="eyebrow">YOUR MARKET WORKSPACE</p>

//             <h1 className="dashboard-title">
//               AI <span>Market Research</span> Assistant
//             </h1>

//             <p className="page-subtitle">
//               Research, analyze and learn — all in one place.
//             </p>
//           </div>
//           <span className="workspace-badge">
//             <span className="connection-dot" />
//             Research workspace
//           </span>
//         </header>

//         <section className="search-section dashboard-search" id="research">
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">STOCK DISCOVERY</p>
//               <h2>Search & Research</h2>
//               <p>Find a stock to explore its market data and analysis.</p>
//             </div>
//           </div>

//           <label htmlFor="stock">Stock name or symbol</label>

//           <input
//             id="stock"
//             type="text"
//             placeholder="e.g. RELIANCE, TCS, INFY"
//             value={stock}
//             onChange={(event) => {
//               setStock(event.target.value);
//               setSelectedAsset(null);
//             }}
//           />

//           <div className="search-actions">
//             <button
//               className="search-button-secondary"
//               onClick={searchStocks}
//               disabled={searching || loading}
//             >
//               {searching ? "Searching..." : "Search Stocks"}
//             </button>

//             <button
//               className="search-button-primary"
//               onClick={researchStock}
//               disabled={loading || searching}
//             >
//               {loading ? "Researching..." : "Research Stock"}
//             </button>
//           </div>

//           {searchResults.length > 0 && (
//             <div className="search-results">
//               <h3>Matching stocks</h3>
//               <div className="search-results-list">
//                 {searchResults.map((asset) => (
//                   <button
//                     key={`${asset["1. symbol"]}-${asset["2. name"]}`}
//                     onClick={() => {
//                       setSelectedAsset(asset);
//                       setStock(asset["1. symbol"]);
//                       setSearchResults([]);
//                       setCompanyProfile({
//                         name: asset["2. name"],
//                         symbol: asset["1. symbol"],
//                         region: asset["4. region"],
//                         marketType: asset["3. type"],
//                       });
//                       setMessage(
//                         `Selected: ${asset["2. name"]} (${asset["1. symbol"]})`
//                       );
//                     }}
//                   >
//                     <strong>{asset["2. name"]}</strong>
//                     <span>{asset["1. symbol"]}</span>
//                     <small>{asset["4. region"]}</small>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>

//         {companyProfile && (
//           <section className="status-card company-card">
//             <p className="section-kicker">SELECTED COMPANY</p>
//             <h2>{companyProfile.name}</h2>
//             <div className="company-details">
//               <span>Symbol: <strong>{companyProfile.symbol}</strong></span>
//               <span>Region: <strong>{companyProfile.region}</strong></span>
//               <span>Market: <strong>{companyProfile.marketType}</strong></span>
//             </div>
//             <p>Data source: Alpha Vantage Symbol Search</p>
//           </section>
//         )}

//         {message && (
//           <section className="status-card research-status">
//             <h2>Research Status</h2>
//             <p>{message}</p>
//           </section>
//         )}

//         <section className="dashboard-section market-section" id="market-overview">
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">MARKET DATA</p>
//               <h2>Market Overview</h2>
//               <p>Summary of the selected stock.</p>
//             </div>
//           </div>
//           <MarketSummary marketData={marketData} />
//         </section>

//         {marketData && chartData.length > 0 && (
//           <section className="dashboard-section analysis-section" id="technical-analysis">
//             <div className="section-heading">
//               <div>
//                 <p className="section-kicker">INDICATORS</p>
//                 <h2>Technical Analysis</h2>
//                 <p>Reference indicators calculated from available historical data.</p>
//               </div>
//             </div>
//             <TechnicalAnalysis
//               latestClose={latestClose}
//               sma5={sma5}
//             />
//           </section>
//         )}

//         <section className="dashboard-section chart-section" id="historical-chart">
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">PRICE HISTORY</p>
//               <h2>Historical Chart</h2>
//               <p>Review the selected stock's available price history.</p>
//             </div>
//           </div>
//           <HistoricalChart
//             marketData={marketData}
//             chartData={chartData}
//           />
//         </section>

//         <section className="dashboard-section automation-section-wrap" id="automation">
//           <AutomationDashboard />
//         </section>

//         <section className="dashboard-section trading-section-wrap" id="paper-trading">
//           <PaperTrading />
//         </section>

//         <footer className="dashboard-footer">
//           <span>AI Market Research Assistant</span>
//           <span>Educational research · Paper trading simulation</span>
//         </footer>
//       </main>
//     </div>
//   );


// }

// export default App;














// import { useEffect, useRef, useState } from "react";
// import "./App.css";
// import TechnicalAnalysis from "./Components/TechnicalAnalysis";
// import MarketSummary from "./Components/MarketSummary";
// import HistoricalChart from "./Components/HistoricalChart";
// import PaperTrading from "./Components/PaperTrading";
// import AutomationDashboard from "./Components/AutomationDashboard";

// function App() {
//   const [stock, setStock] = useState("");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [marketData, setMarketData] = useState(null);

//   const [searchResults, setSearchResults] = useState([]);
//   const [searching, setSearching] = useState(false);
//   const [selectedAsset, setSelectedAsset] = useState(null);
//   const [companyProfile, setCompanyProfile] = useState(null);

//   // Start the historical chart animation only when its section enters view.
//   const chartSectionRef = useRef(null);
//   const [chartVisible, setChartVisible] = useState(false);

//   useEffect(() => {
//     setChartVisible(false);

//     const section = chartSectionRef.current;
//     if (!section || !marketData) return;

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setChartVisible(true);
//           observer.disconnect();
//         }
//       },
//       { threshold: 0.2 }
//     );

//     observer.observe(section);
//     return () => observer.disconnect();
//   }, [marketData]);



//   const searchStocks = async () => {
//     if (!stock.trim()) {
//       setMessage("Enter a stock name or symbol");
//       return;
//     }

//     try {
//       setSearching(true);
//       setMessage("");
//       setSearchResults([]);
//       setSelectedAsset(null);
//       setCompanyProfile(null);
//       setMarketData(null);

//       const response = await fetch(
//         `http://localhost:5000/api/market-search?keywords=${encodeURIComponent(stock.trim())}`
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         setMessage(data.message || "Stock search failed");
//         return;
//       }

//       setSearchResults(data.results || []);

//       if (!data.results || data.results.length === 0) {
//         setMessage("No matching stocks found");
//       }
//     } catch (error) {
//       console.error("Stock search error:", error);
//       setMessage("Could not connect to the backend");
//     } finally {
//       setSearching(false);
//     }
//   };


//   const researchStock = async () => {
//     if (!stock.trim()) {
//       setMessage("Enter stock name or symbol");
//       return;
//     }

//     try {
//       setLoading(true);
//       setMessage("");



//       if (selectedAsset) {
//         const marketSymbol = selectedAsset["1. symbol"];

//         const marketResponse = await fetch(
//           `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
//         );

//         const marketResult = await marketResponse.json();

//         if (!marketResponse.ok) {
//           setMarketData(null);
//           setMessage(
//             marketResult.message || "Failed to load market data"
//           );
//           return;
//         }

//         setMarketData(marketResult);
//         setMessage(`Market data loaded for ${marketResult.symbol}`);
//         return;
//       }




//       const response = await fetch("http://localhost:5000/api/research", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           stock: stock,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         setMessage(data.message);
//         return;
//       }

//       const marketSymbolMap = {
//         RELIANCE: "RELIANCE.BSE",
//       };

//       const marketSymbol = marketSymbolMap[data.stock];

//       if (!marketSymbol) {
//         setMarketData(null);
//         setMessage(
//           `Stock validated, but market data mapping is not added for ${data.stock}`
//         );
//         return;
//       }

//       const marketResponse = await fetch(
//         `http://localhost:5000/api/market-data?symbol=${encodeURIComponent(marketSymbol)}`
//       );

//       const marketResult = await marketResponse.json();

//       if (!marketResponse.ok) {
//         setMarketData(null);
//         setMessage(marketResult.message || "Failed to load market data");
//         return;
//       }

//       setMarketData(marketResult);
//       setMessage(`Market data loaded for ${marketResult.symbol}`);


//     } catch (error) {
//       setMessage("Backend connection failed");
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const chartData = marketData?.historicalData
//     ? Object.entries(marketData.historicalData)
//       .map(([date, values]) => ({
//         date,
//         close: Number(values["4. close"]),
//       }))
//       .sort((a, b) => a.date.localeCompare(b.date))
//       .slice(-30)
//     : [];


//   const validClosingPrices = chartData
//     .map((day) => day.close)
//     .filter((price) => Number.isFinite(price));

//   const sma5 =
//     validClosingPrices.length >= 5
//       ? chartData
//         .slice(-5)
//         .reduce((total, day) => total + day.close, 0) / 5
//       : null;

//   const latestClose =
//     chartData.length > 0
//       ? chartData[chartData.length - 1].close
//       : null;

//   return (
//     <div className="app dashboard-layout">
//       <aside className="sidebar">

//         <a className="brand" href="#home">
//           <span className="brand-icon" aria-hidden="true">
//             ↗
//           </span>

//           <span className="brand-text">
//             <strong>AI Market</strong>
//             <small>Research Assistant</small>
//           </span>
//         </a>

//         <nav className="sidebar-nav" aria-label="Main navigation">
//           <a className="nav-link active" href="#home">⌂ <span>Overview</span></a>
//           <a className="nav-link" href="#research">⌕ <span>Research</span></a>
//           <a className="nav-link" href="#automation">↗ <span>Automation</span></a>
//           <a className="nav-link" href="#paper-trading">▤ <span>Paper Trading</span></a>
//         </nav>

//         <div className="sidebar-footer">
//           <span className="connection-dot" />
//           <div>
//             <strong>Research workspace</strong>
//             <small>Market data & analysis</small>
//           </div>
//         </div>
//       </aside>

//       <main className="dashboard-main" id="home">
//         <header className="topbar">
//           <div>
//             <p className="eyebrow">YOUR MARKET WORKSPACE</p>

//             <h1 className="dashboard-title">
//               AI <span>Market Research</span> Assistant
//             </h1>

//             <p className="page-subtitle">
//               Research, analyze and learn — all in one place.
//             </p>
//           </div>
//           <span className="workspace-badge">
//             <span className="connection-dot" />
//             Research workspace
//           </span>
//         </header>

//         <section className="search-section dashboard-search" id="research">
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">STOCK DISCOVERY</p>
//               <h2>Search & Research</h2>
//               <p>Find a stock to explore its market data and analysis.</p>
//             </div>
//           </div>

//           <label htmlFor="stock">Stock name or symbol</label>

//           <input
//             id="stock"
//             type="text"
//             placeholder="e.g. RELIANCE, TCS, INFY"
//             value={stock}
//             onChange={(event) => {
//               setStock(event.target.value);
//               setSelectedAsset(null);
//             }}
//           />

//           <div className="search-actions">
//             <button
//               className="search-button-secondary"
//               onClick={searchStocks}
//               disabled={searching || loading}
//             >
//               {searching ? "Searching..." : "Search Stocks"}
//             </button>

//             <button
//               className="search-button-primary"
//               onClick={researchStock}
//               disabled={loading || searching}
//             >
//               {loading ? "Researching..." : "Research Stock"}
//             </button>
//           </div>

//           {searchResults.length > 0 && (
//             <div className="search-results">
//               <h3>Matching stocks</h3>
//               <div className="search-results-list">
//                 {searchResults.map((asset) => (
//                   <button
//                     key={`${asset["1. symbol"]}-${asset["2. name"]}`}
//                     onClick={() => {
//                       setSelectedAsset(asset);
//                       setStock(asset["1. symbol"]);
//                       setSearchResults([]);
//                       setCompanyProfile({
//                         name: asset["2. name"],
//                         symbol: asset["1. symbol"],
//                         region: asset["4. region"],
//                         marketType: asset["3. type"],
//                       });
//                       setMessage(
//                         `Selected: ${asset["2. name"]} (${asset["1. symbol"]})`
//                       );
//                     }}
//                   >
//                     <strong>{asset["2. name"]}</strong>
//                     <span>{asset["1. symbol"]}</span>
//                     <small>{asset["4. region"]}</small>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>

//         {companyProfile && (
//           <section className="status-card company-card">
//             <p className="section-kicker">SELECTED COMPANY</p>
//             <h2>{companyProfile.name}</h2>
//             <div className="company-details">
//               <span>Symbol: <strong>{companyProfile.symbol}</strong></span>
//               <span>Region: <strong>{companyProfile.region}</strong></span>
//               <span>Market: <strong>{companyProfile.marketType}</strong></span>
//             </div>
//             <p>Data source: Alpha Vantage Symbol Search</p>
//           </section>
//         )}

//         {message && (
//           <section className="status-card research-status">
//             <h2>Research Status</h2>
//             <p>{message}</p>
//           </section>
//         )}

//         <section className="dashboard-section market-section" id="market-overview">
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">MARKET DATA</p>
//               <h2>Market Overview</h2>
//               <p>Summary of the selected stock.</p>
//             </div>
//           </div>
//           <MarketSummary marketData={marketData} />
//         </section>

//         {marketData && chartData.length > 0 && (
//           <section className="dashboard-section analysis-section" id="technical-analysis">
//             <div className="section-heading">
//               <div>
//                 <p className="section-kicker">INDICATORS</p>
//                 <h2>Technical Analysis</h2>
//                 <p>Reference indicators calculated from available historical data.</p>
//               </div>
//             </div>
//             <TechnicalAnalysis
//               latestClose={latestClose}
//               sma5={sma5}
//             />
//           </section>
//         )}

//         <section
//           className="dashboard-section chart-section"
//           id="historical-chart"
//           ref={chartSectionRef}
//         >
//           <div className="section-heading">
//             <div>
//               <p className="section-kicker">PRICE HISTORY</p>
//               <h2>Historical Chart</h2>
//               <p>Review the selected stock's available price history.</p>
//             </div>
//           </div>
//           {chartVisible && (
//             <HistoricalChart
//               marketData={marketData}
//               chartData={chartData}
//             />
//           )}
//         </section>

//         <section className="dashboard-section automation-section-wrap" id="automation">
//           <AutomationDashboard />
//         </section>

//         <section className="dashboard-section trading-section-wrap" id="paper-trading">
//           <PaperTrading />
//         </section>

//         <footer className="dashboard-footer">
//           <span>AI Market Research Assistant</span>
//           <span>Educational research · Paper trading simulation</span>
//         </footer>
//       </main>
//     </div>
//   );


// }

// export default App;










import { useEffect, useRef, useState } from "react";
import "./App.css";
import TechnicalAnalysis from "./Components/TechnicalAnalysis";
import MarketSummary from "./Components/MarketSummary";
import HistoricalChart from "./Components/HistoricalChart";
import PaperTrading from "./Components/PaperTrading";
import AutomationDashboard from "./Components/AutomationDashboard";

function App() {
  const [stock, setStock] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [marketData, setMarketData] = useState(null);

  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [companyProfile, setCompanyProfile] = useState(null);

  // Trigger the chart only when its section reaches the central part of the viewport.
  const chartSectionRef = useRef(null);
  const [chartVisible, setChartVisible] = useState(false);

  useEffect(() => {
    setChartVisible(false);

    const section = chartSectionRef.current;
    if (!section || !marketData || chartData.length === 0) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setChartVisible(true);
          observer.disconnect();
        }
      },
      {
        root: null,
        // Ignore the bottom part of the viewport so the animation doesn't
        // start while the user is still far above the actual chart.
        rootMargin: "0px 0px -45% 0px",
        threshold: 0.1,
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [marketData]);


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
      setCompanyProfile(null);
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

  const chartData = marketData?.historicalData
    ? Object.entries(marketData.historicalData)
      .map(([date, values]) => ({
        date,
        close: Number(values["4. close"]),
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
    : [];


  const validClosingPrices = chartData
    .map((day) => day.close)
    .filter((price) => Number.isFinite(price));

  const sma5 =
    validClosingPrices.length >= 5
      ? chartData
        .slice(-5)
        .reduce((total, day) => total + day.close, 0) / 5
      : null;

  const latestClose =
    chartData.length > 0
      ? chartData[chartData.length - 1].close
      : null;

  return (
    <div className="app dashboard-layout">
      <aside className="sidebar">

        <a className="brand" href="#home">
          <span className="brand-icon" aria-hidden="true">
            ↗
          </span>

          <span className="brand-text">
            <strong>AI Market</strong>
            <small>Research Assistant</small>
          </span>
        </a>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#home">⌂ <span>Overview</span></a>
          <a className="nav-link" href="#research">⌕ <span>Research</span></a>
          <a className="nav-link" href="#automation">↗ <span>Automation</span></a>
          <a className="nav-link" href="#paper-trading">▤ <span>Paper Trading</span></a>
        </nav>

        <div className="sidebar-footer">
          <span className="connection-dot" />
          <div>
            <strong>Research workspace</strong>
            <small>Market data & analysis</small>
          </div>
        </div>
      </aside>

      <main className="dashboard-main" id="home">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR MARKET WORKSPACE</p>

            <h1 className="dashboard-title">
              AI <span>Market Research</span> Assistant
            </h1>

            <p className="page-subtitle">
              Research, analyze and learn — all in one place.
            </p>
          </div>
          <span className="workspace-badge">
            <span className="connection-dot" />
            Research workspace
          </span>
        </header>

        <section className="search-section dashboard-search" id="research">
          <div className="section-heading">
            <div>
              <p className="section-kicker">STOCK DISCOVERY</p>
              <h2>Search & Research</h2>
              <p>Find a stock to explore its market data and analysis.</p>
            </div>
          </div>

          <label htmlFor="stock">Stock name or symbol</label>

          <input
            id="stock"
            type="text"
            placeholder="e.g. RELIANCE, TCS, INFY"
            value={stock}
            onChange={(event) => {
              setStock(event.target.value);
              setSelectedAsset(null);
            }}
          />

          <div className="search-actions">
            <button
              className="search-button-secondary"
              onClick={searchStocks}
              disabled={searching || loading}
            >
              {searching ? "Searching..." : "Search Stocks"}
            </button>

            <button
              className="search-button-primary"
              onClick={researchStock}
              disabled={loading || searching}
            >
              {loading ? "Researching..." : "Research Stock"}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="search-results">
              <h3>Matching stocks</h3>
              <div className="search-results-list">
                {searchResults.map((asset) => (
                  <button
                    key={`${asset["1. symbol"]}-${asset["2. name"]}`}
                    onClick={() => {
                      setSelectedAsset(asset);
                      setStock(asset["1. symbol"]);
                      setSearchResults([]);
                      setCompanyProfile({
                        name: asset["2. name"],
                        symbol: asset["1. symbol"],
                        region: asset["4. region"],
                        marketType: asset["3. type"],
                      });
                      setMessage(
                        `Selected: ${asset["2. name"]} (${asset["1. symbol"]})`
                      );
                    }}
                  >
                    <strong>{asset["2. name"]}</strong>
                    <span>{asset["1. symbol"]}</span>
                    <small>{asset["4. region"]}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {companyProfile && (
          <section className="status-card company-card">
            <p className="section-kicker">SELECTED COMPANY</p>
            <h2>{companyProfile.name}</h2>
            <div className="company-details">
              <span>Symbol: <strong>{companyProfile.symbol}</strong></span>
              <span>Region: <strong>{companyProfile.region}</strong></span>
              <span>Market: <strong>{companyProfile.marketType}</strong></span>
            </div>
            <p>Data source: Alpha Vantage Symbol Search</p>
          </section>
        )}

        {message && (
          <section className="status-card research-status">
            <h2>Research Status</h2>
            <p>{message}</p>
          </section>
        )}

        <section className="dashboard-section market-section" id="market-overview">
          <div className="section-heading">
            <div>
              <p className="section-kicker">MARKET DATA</p>
              <h2>Market Overview</h2>
              <p>Summary of the selected stock.</p>
            </div>
          </div>
          <MarketSummary marketData={marketData} />
        </section>

        {marketData && chartData.length > 0 && (
          <section className="dashboard-section analysis-section" id="technical-analysis">
            <div className="section-heading">
              <div>
                <p className="section-kicker">INDICATORS</p>
                <h2>Technical Analysis</h2>
                <p>Reference indicators calculated from available historical data.</p>
              </div>
            </div>
            <TechnicalAnalysis
              latestClose={latestClose}
              sma5={sma5}
            />
          </section>
        )}

        <section
          className="dashboard-section chart-section"
          id="historical-chart"
          ref={chartSectionRef}
        >
          <div className="section-heading">
            <div>
              <p className="section-kicker">PRICE HISTORY</p>
              <h2>Historical Chart</h2>
              <p>Review the selected stock's available price history.</p>
            </div>
          </div>
          {chartVisible && (
            <HistoricalChart
              marketData={marketData}
              chartData={chartData}
            />
          )}
        </section>

        <section className="dashboard-section automation-section-wrap" id="automation">
          <AutomationDashboard />
        </section>

        <section className="dashboard-section trading-section-wrap" id="paper-trading">
          <PaperTrading />
        </section>

        <footer className="dashboard-footer">
          <span>AI Market Research Assistant</span>
          <span>Educational research · Paper trading simulation</span>
        </footer>
      </main>
    </div>
  );


}

export default App;