import { useCallback, useEffect, useMemo, useState } from "react";
import "./AutomationDashboard.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
const API = `${API_BASE_URL}/api/automation`;

function normalizeSymbol(value) {
  return String(value || "").trim().toUpperCase();
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function getSavedTime(item) {
  const time = new Date(item?.savedAt || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}

function AutomationDashboard() {
  const [watchlist, setWatchlist] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [removingSymbol, setRemovingSymbol] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAutomationData = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLoading(true);
    setError("");

    try {
      const [watchlistResponse, historyResponse] = await Promise.all([
        fetch(`${API}/watchlist`),
        fetch(`${API}/history`),
      ]);
      const [watchlistData, historyData] = await Promise.all([
        watchlistResponse.json(),
        historyResponse.json(),
      ]);

      if (!watchlistResponse.ok) {
        throw new Error(watchlistData.message || "Could not load watchlist");
      }
      if (!historyResponse.ok) {
        throw new Error(historyData.message || "Could not load research history");
      }

      setWatchlist(Array.isArray(watchlistData.watchlist) ? watchlistData.watchlist : []);
      setHistory(Array.isArray(historyData.history) ? historyData.history : []);
    } catch (err) {
      setError(err.message || "Could not connect to the backend");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAutomationData();
  }, [loadAutomationData]);

  // Keep one newest record per active watchlist symbol for the compact view.
  const latestHistory = useMemo(() => {
    const activeSymbols = new Set(watchlist.map(normalizeSymbol));
    const newestBySymbol = new Map();

    [...history]
      .sort((a, b) => getSavedTime(b) - getSavedTime(a))
      .forEach((item) => {
        const symbol = normalizeSymbol(item.symbol);
        if (!symbol || !activeSymbols.has(symbol) || newestBySymbol.has(symbol)) return;
        newestBySymbol.set(symbol, item);
      });

    return [...newestBySymbol.values()].sort((a, b) =>
      normalizeSymbol(a.symbol).localeCompare(normalizeSymbol(b.symbol))
    );
  }, [history, watchlist]);

  const displayedHistory = showAllHistory
    ? [...history]
      .filter((item) => watchlist.some((symbol) => normalizeSymbol(symbol) === normalizeSymbol(item.symbol)))
      .sort((a, b) => getSavedTime(b) - getSavedTime(a))
    : latestHistory;

  const removeFromAutomation = async (symbol) => {
    const normalized = normalizeSymbol(symbol);
    if (!normalized) return;

    const confirmed = window.confirm(
      `Stop automation for ${normalized}? Saved research history will be kept. Research this stock again to add it back.`
    );
    if (!confirmed) return;

    setRemovingSymbol(normalized);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API}/watchlist/${encodeURIComponent(symbol)}`,
        { method: "DELETE" }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Could not stop ${normalized}`);

      setMessage(`Automation stopped for ${normalized}. Saved history was preserved.`);
      await loadAutomationData({ quiet: true });
    } catch (err) {
      setError(
        err.message ||
        "Could not stop automation. Make sure the backend DELETE watchlist route has been added."
      );
    } finally {
      setRemovingSymbol("");
    }
  };

  const runAutomation = async () => {
    setRunning(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API}/run`, { method: "POST" });
      const result = await response.json();

      if (Array.isArray(result.saved) && result.saved.length > 0) {
        setMessage(`Saved: ${result.saved.join(", ")}`);
      } else {
        setMessage(result.message || "Automation finished.");
      }

      if (Array.isArray(result.failed) && result.failed.length > 0) {
        setError(result.failed.map((item) => `${item.symbol}: ${item.reason}`).join(" | "));
      } else if (!response.ok) {
        setError(result.message || "Automation failed.");
      }
      await loadAutomationData({ quiet: true });
    } catch (err) {
      setError(err.message || "Could not run automation");
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="automation-dashboard" aria-labelledby="automation-title">
      <div className="automation-header">
        <div className="automation-heading-copy">
          <p className="automation-kicker">WORKFLOW CONTROL</p>
          <h2 id="automation-title">Research Automation</h2>
          <p>Manage which stocks are included in automated research.</p>
        </div>
        <span className="automation-badge"><span className="automation-status-dot" /> AUTOMATION</span>
      </div>

      <div className="automation-actions">
        <button type="button" className="automation-button automation-button-secondary" onClick={() => loadAutomationData()} disabled={loading || running || Boolean(removingSymbol)}>
          <span aria-hidden="true">↻</span>{loading ? "Refreshing..." : "Refresh Data"}
        </button>
        <button type="button" className="automation-button automation-button-primary" onClick={runAutomation} disabled={running || loading || watchlist.length === 0 || Boolean(removingSymbol)}>
          <span aria-hidden="true">{running ? "◌" : "▶"}</span>{running ? "Running Research..." : "Run Automation"}
        </button>
        <button type="button" className="automation-button automation-button-toggle" onClick={() => setDetailsOpen((open) => !open)} aria-expanded={detailsOpen} aria-controls="automation-details">
          <span aria-hidden="true">{detailsOpen ? "−" : "+"}</span>{detailsOpen ? "Hide Details" : "Manage Stocks & History"}
        </button>
      </div>

      {message && <p className="automation-feedback automation-message" role="status">{message}</p>}
      {error && <p className="automation-feedback automation-error" role="alert">{error}</p>}

      <div className="automation-stats">
        <article className="automation-stat-card"><span className="automation-stat-label">Active Automation Stocks</span><strong>{loading ? "—" : watchlist.length}</strong><small>Only these stocks run automatically</small></article>
        <article className="automation-stat-card"><span className="automation-stat-label">Saved Research Records</span><strong>{loading ? "—" : history.length}</strong><small>Historical data is preserved</small></article>
      </div>

      <div id="automation-details" className={`automation-details ${detailsOpen ? "is-open" : ""}`} aria-hidden={!detailsOpen}>
        {detailsOpen && <div className="automation-details-inner">
          <section className="automation-section">
            <div className="automation-subheading">
              <div><h3>Active Automation Watchlist</h3><p>Stop a stock to remove it from future automation runs. Its saved history will not be deleted.</p></div>
              <span className="automation-count">{watchlist.length} active</span>
            </div>
            {loading ? <p className="automation-empty">Loading watchlist...</p> : watchlist.length === 0 ? <p className="automation-empty">No active stocks. Research a stock again to add it back.</p> : (
              <div className="automation-stock-list">
                {watchlist.map((symbol) => (
                  <div className="automation-stock-row" key={symbol}>
                    <span className="automation-stock-name"><span className="automation-chip-dot" />{symbol}</span>
                    <span className="automation-stock-status">ACTIVE</span>
                    <button type="button" className="automation-stop-button" onClick={() => removeFromAutomation(symbol)} disabled={Boolean(removingSymbol) || running}>
                      {removingSymbol === normalizeSymbol(symbol) ? "Stopping..." : "Stop automation"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="automation-section">
            <div className="automation-subheading">
              <div><h3>Research History</h3><p>{showAllHistory ? "All saved records for active stocks." : "Compact view: latest saved record per active stock."}</p></div>
              <button type="button" className="automation-history-toggle" onClick={() => setShowAllHistory((value) => !value)}>{showAllHistory ? "Show latest only" : "View all records"}</button>
            </div>
            {loading ? <p className="automation-empty">Loading research history...</p> : displayedHistory.length === 0 ? <p className="automation-empty">No saved history for active stocks. Past records are still preserved on the backend.</p> : (
              <div className="automation-table-wrap">
                <table><thead><tr><th>Stock</th><th>Market Date</th><th>Latest Close</th><th>Saved At</th></tr></thead>
                  <tbody>{displayedHistory.map((item, index) => <tr key={`${item.symbol}-${item.savedAt}-${index}`}>
                    <td><span className="automation-table-symbol">{item.symbol || "—"}</span></td>
                    <td>{item.latestDate || "—"}</td><td>{item.latestData?.["4. close"] ?? "—"}</td><td>{formatDate(item.savedAt)}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        </div>}
      </div>
      <p className="automation-note">Stopping automation removes the stock from the active watchlist only; saved research history is not deleted. Research that stock again to add it back.</p>
    </section>
  );
}

export default AutomationDashboard;
