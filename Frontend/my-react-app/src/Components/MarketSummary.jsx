import "./MarketSummary.css";

function MarketSummary({ marketData }) {
  if (!marketData) {
    return null;
  }

  const latest = marketData.latestData;

  const metrics = [
    {
      label: "Opening Price",
      value: latest["1. open"],
      type: "blue",
    },
    {
      label: "Day High",
      value: latest["2. high"],
      type: "rose",
    },
    {
      label: "Day Low",
      value: latest["3. low"],
      type: "blue",
    },
    {
      label: "Closing Price",
      value: latest["4. close"],
      type: "rose",
    },
    {
      label: "Trading Volume",
      value: latest["5. volume"],
      type: "blue",
    },
  ];

  return (
    <section className="market-summary">
      <div className="market-summary__header">
        <div>
          <span className="market-summary__eyebrow">
            MARKET DATA
          </span>

          <h2>{marketData.symbol} — Market Overview</h2>

          <p className="market-summary__subtitle">
            Latest available market statistics for this stock.
          </p>
        </div>

        <span className="market-summary__badge">
          <span className="market-summary__status-dot"></span>
          Market Data
        </span>
      </div>

      <div className="market-summary__meta">
        <div>
          <span>Data Source</span>
          <strong>{marketData.source || "Not available"}</strong>
        </div>

        <div>
          <span>Latest Available Date</span>
          <strong>{marketData.latestDate || "Not available"}</strong>
        </div>
      </div>

      <div className="market-summary__grid">
        {metrics.map((metric) => (
          <article
            className={`market-metric market-metric--${metric.type}`}
            key={metric.label}
          >
            <span className="market-metric__label">
              {metric.label}
            </span>

            <strong className="market-metric__value">
              {metric.value ?? "N/A"}
            </strong>
          </article>
        ))}
      </div>

      <p className="market-summary__disclaimer">
        Market data is provided for research and educational purposes.
        It may not represent real-time prices.
      </p>
    </section>
  );
}

export default MarketSummary;
