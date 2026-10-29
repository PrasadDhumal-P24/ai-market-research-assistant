import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import "./HistoricalChart.css";
function HistoricalChart({ marketData, chartData }) {
  if (!marketData || chartData.length === 0) {
    return null;
  }

  return (
    <section className="status-card chart-card">
      <h2>Historical Closing Price</h2>

      <p>
        {marketData.symbol} · Last 30 available trading days
      </p>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 5,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#243B53"
            />

            <XAxis
              dataKey="date"
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              tickFormatter={(date) => date.slice(5)}
              minTickGap={25}
            />

            <YAxis
              domain={["auto", "auto"]}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              width={75}
              tickFormatter={(price) =>
                price.toLocaleString("en-IN")
              }
            />

            <Tooltip
              labelFormatter={(date) => `Date: ${date}`}
              formatter={(value) => [
                Number(value).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
                "Closing Price",
              ]}
              contentStyle={{
                backgroundColor: "#0F172A",
                border: "1px solid #334155",
                borderRadius: "8px",
              }}
            />

            <Line
              type="monotone"
              dataKey="close"
              name="Closing Price"
              stroke="#007BA7"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#FF2D95",
                stroke: "#FFFFFF",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default HistoricalChart;