
// function TechnicalAnalysis({ latestClose, sma5 }) {
//     return (
//         <section className="status-card">
//             <h2>Technical Analysis</h2>

//             <p>
//                 Latest Close:{" "}
//                 {latestClose !== null
//                     ? latestClose.toLocaleString("en-IN", {
//                         minimumFractionDigits: 2,
//                         maximumFractionDigits: 2,
//                     })
//                     : "Not available"}
//             </p>

//             <p>
//                 5-Day SMA:{" "}
//                 {sma5 !== null
//                     ? sma5.toLocaleString("en-IN", {
//                         minimumFractionDigits: 2,
//                         maximumFractionDigits: 2,
//                     })
//                     : "Not enough data"}
//             </p>

//             <p>
//                 Price vs SMA:{" "}
//                 <p>
//                     Interpretation:{" "}
//                     {sma5 === null
//                         ? "Not enough historical data to compare."
//                         : latestClose > sma5
//                             ? "Latest close is above its 5-day average."
//                             : latestClose < sma5
//                                 ? "Latest close is below its 5-day average."
//                                 : "Latest close equals its 5-day average."}
//                 </p>
//                 {sma5 === null || latestClose === null
//                     ? "Not available"
//                     : latestClose > sma5
//                         ? "Above SMA"
//                         : latestClose < sma5
//                             ? "Below SMA"
//                             : "Equal to SMA"}
//             </p>

//             <p>
//                 <small>
//                     Educational indicator only — not a buy or sell recommendation.
//                 </small>
//             </p>
//         </section>
//     );
// }

// export default TechnicalAnalysis;




function TechnicalAnalysis({ latestClose, sma5 }) {
  const hasValidData =
    Number.isFinite(latestClose) &&
    Number.isFinite(sma5);

  const priceStatus = !hasValidData
    ? "Not available"
    : latestClose > sma5
      ? "Above SMA"
      : latestClose < sma5
        ? "Below SMA"
        : "Equal to SMA";

  const interpretation = !hasValidData
    ? "Not enough valid historical data to compare."
    : latestClose > sma5
      ? "Latest close is above its 5-day average."
      : latestClose < sma5
        ? "Latest close is below its 5-day average."
        : "Latest close equals its 5-day average.";

  const formatPrice = (value) =>
    Number.isFinite(value)
      ? value.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "Not available";

  return (
    <section className="status-card">
      <h2>Technical Analysis</h2>

      <p>Latest Close: {formatPrice(latestClose)}</p>
      <p>
        5-Day SMA:{" "}
        {Number.isFinite(sma5)
          ? formatPrice(sma5)
          : "Not enough data"}
      </p>

      <p>Price vs SMA: {priceStatus}</p>
      <p>Interpretation: {interpretation}</p>

      <p>
        <small>
          Educational indicator only — not a buy or sell recommendation.
        </small>
      </p>
    </section>
  );
}

export default TechnicalAnalysis;
