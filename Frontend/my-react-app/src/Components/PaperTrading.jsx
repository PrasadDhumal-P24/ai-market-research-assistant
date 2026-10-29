
import { useState, useEffect } from "react";
import "./PaperTrading.css";

const STORAGE_KEY = "paperTradingData";

function loadSavedState() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            return {
                balance:
                    typeof parsedData.balance === "number"
                        ? parsedData.balance
                        : 100000,

                holdings:
                    parsedData.holdings &&
                        typeof parsedData.holdings === "object" &&
                        !Array.isArray(parsedData.holdings)
                        ? parsedData.holdings
                        : {},

                transactions: Array.isArray(parsedData.transactions)
                    ? parsedData.transactions
                    : [],
            };
        }
    } catch (error) {
        console.error("Could not load paper trading data:", error);
    }

    return {
        balance: 100000,
        holdings: {},
        transactions: [],
    };
}



function PaperTrading() {
    const [savedState] = useState(loadSavedState);
    const [balance, setBalance] = useState(savedState.balance);
    const [symbol, setSymbol] = useState("");
    const [price, setPrice] = useState("");
    const [quantity, setQuantity] = useState("");
    const [message, setMessage] = useState("");
    const [holdings, setHoldings] = useState(savedState.holdings);
    const [transactions, setTransactions] = useState(
        savedState.transactions
    );

    const formatMoney = (amount) =>
        amount.toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        });

    const handleTrade = (type) => {
        const stockSymbol = symbol.trim().toUpperCase();
        const tradePrice = Number(price);
        const tradeQuantity = Number(quantity);
        const total = tradePrice * tradeQuantity;

        if (
            !stockSymbol ||
            !price.trim() ||
            !quantity.trim() ||
            !Number.isFinite(tradePrice) ||
            !Number.isSafeInteger(tradeQuantity) ||
            tradePrice <= 0 ||
            tradeQuantity <= 0 ||
            !Number.isFinite(total) ||
            total <= 0
        ) {
            setMessage("Enter a valid symbol, price and whole-number quantity.");
            return;
        }

        if (type === "BUY" && total > balance) {
            setMessage("Insufficient virtual balance.");
            return;
        }

        const currentHolding = holdings[stockSymbol];
        const currentQuantity = currentHolding?.quantity || 0;

        if (type === "SELL" && tradeQuantity > currentQuantity) {
            setMessage(
                `You own only ${currentQuantity} shares of ${stockSymbol}.`
            );
            return;
        }

        if (type === "BUY") {
            const newQuantity = currentQuantity + tradeQuantity;

            if (!Number.isSafeInteger(newQuantity)) {
                setMessage("Quantity limit exceeded.");
                return;
            }

            const previousCost =
                (currentHolding?.averagePrice || 0) * currentQuantity;
            const newAveragePrice =
                (previousCost + total) / newQuantity;

            setBalance((current) => current - total);

            setHoldings((current) => ({
                ...current,
                [stockSymbol]: {
                    quantity: newQuantity,
                    averagePrice: newAveragePrice,
                },
            }));
        } else {
            const remainingQuantity = currentQuantity - tradeQuantity;

            setBalance((current) => current + total);

            setHoldings((current) => {
                const updated = { ...current };

                if (remainingQuantity === 0) {
                    delete updated[stockSymbol];
                } else {
                    updated[stockSymbol] = {
                        ...updated[stockSymbol],
                        quantity: remainingQuantity,
                    };
                }

                return updated;
            });
        }

        const transaction = {
            id: `${Date.now()}-${transactions.length}`,
            symbol: stockSymbol,
            type,
            price: tradePrice,
            quantity: tradeQuantity,
            total,
            time: new Date().toLocaleString("en-IN"),
        };

        setTransactions((current) => [transaction, ...current]);
        setMessage(
            `${type} successful: ${tradeQuantity} shares of ${stockSymbol} at ${formatMoney(tradePrice)} per share.`
        );
        setQuantity("");
    };

    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    balance,
                    holdings,
                    transactions,
                })
            );
        } catch (error) {
            console.error("Could not save paper trading data:", error);
        }
    }, [balance, holdings, transactions]);

    return (
        <section className="status-card paper-trading">
            <div className="paper-trading__header">
                <div>
                    <h2>Paper Trading Portfolio</h2>
                    <p className="paper-trading__subtitle">
                        Practice trading with virtual money.
                    </p>
                </div>

                <span className="paper-trading__badge">SIMULATION</span>
            </div>

            <div className="paper-trading__balance">
                <span>Available Virtual Cash</span>
                <strong>{formatMoney(balance)}</strong>
            </div>

            <div className="paper-trading__form">
                <div className="paper-trading__field">
                    <label htmlFor="paper-symbol">Stock Symbol</label>
                    <input
                        id="paper-symbol"
                        value={symbol}
                        onChange={(event) => setSymbol(event.target.value)}
                        placeholder="e.g. RELIANCE"
                    />
                </div>

                <div className="paper-trading__field">
                    <label htmlFor="paper-price">Price per share (₹)</label>
                    <input
                        id="paper-price"
                        type="number"
                        min="0"
                        step="any"
                        value={price}
                        onChange={(event) => setPrice(event.target.value)}
                        placeholder="Enter price"
                    />
                </div>

                <div className="paper-trading__field">
                    <label htmlFor="paper-quantity">Quantity</label>
                    <input
                        id="paper-quantity"
                        type="number"
                        min="1"
                        step="1"
                        value={quantity}
                        onChange={(event) => setQuantity(event.target.value)}
                        placeholder="Enter quantity"
                    />
                </div>

                <div className="paper-trading__actions">
                    <button
                        type="button"
                        className="paper-trading__buy"
                        onClick={() => handleTrade("BUY")}
                    >
                        Buy Stock
                    </button>

                    <button
                        type="button"
                        className="paper-trading__sell"
                        onClick={() => handleTrade("SELL")}
                    >
                        Sell Stock
                    </button>
                </div>
            </div>

            {message && (
                <p className="paper-trading__message" role="status">
                    {message}
                </p>
            )}

            <div>
                <h3>Portfolio Holdings</h3>

                {Object.keys(holdings).length === 0 ? (
                    <p>No stocks in your portfolio yet.</p>
                ) : (
                    <div className="paper-trading__table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Symbol</th>
                                    <th>Quantity</th>
                                    <th>Average Buy Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(holdings).map(([stockSymbol, holding]) => (
                                    <tr key={stockSymbol}>
                                        <td>{stockSymbol}</td>
                                        <td>{holding.quantity}</td>
                                        <td>{formatMoney(holding.averagePrice)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div>
                <h3>Transaction History</h3>

                {transactions.length === 0 ? (
                    <p>No transactions yet.</p>
                ) : (
                    <div className="paper-trading__table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Type</th>
                                    <th>Symbol</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td>{transaction.time}</td>
                                        <td>{transaction.type}</td>
                                        <td>{transaction.symbol}</td>
                                        <td>{transaction.quantity}</td>
                                        <td>{formatMoney(transaction.price)}</td>
                                        <td>{formatMoney(transaction.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <p className="paper-trading__disclaimer">
                Simulated trading only — no real money or actual orders.
                Prices are entered manually for practice.
            </p>
        </section>
    );
}

export default PaperTrading;
