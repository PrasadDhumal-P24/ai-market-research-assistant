
import { useState, useEffect } from "react";
import "./PaperTrading.css";

const STORAGE_KEY = "paperTradingData";
const INITIAL_BALANCE = 100000;
const RECENT_LIMIT = 5;

function loadSavedState() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            return {
                balance:
                    typeof parsedData.balance === "number"
                        ? parsedData.balance
                        : INITIAL_BALANCE,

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
        balance: INITIAL_BALANCE,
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

    const [historyVisible, setHistoryVisible] = useState(true);
    const [showAllTransactions, setShowAllTransactions] = useState(false);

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
            setMessage(
                "Enter a valid symbol, price and whole-number quantity."
            );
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

        // Show the latest transaction after a successful trade.
        setHistoryVisible(true);
        setShowAllTransactions(false);
    };

    // Delete one history record only.
    // This does not reverse the trade or change holdings/balance.
    const handleDeleteTransaction = (transactionId) => {
        setTransactions((current) =>
            current.filter(
                (transaction) => transaction.id !== transactionId
            )
        );
    };

    // Clear all history records only.
    // Portfolio holdings and virtual balance remain unchanged.
    const handleClearHistory = () => {
        if (transactions.length === 0) return;

        const confirmed = window.confirm(
            "Are you sure you want to clear all transaction history? Your virtual balance and portfolio holdings will remain unchanged."
        );

        if (!confirmed) return;

        setTransactions([]);
        setShowAllTransactions(false);
        setMessage("Transaction history cleared successfully.");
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

    const totalBuys = transactions.filter(
        (transaction) => transaction.type === "BUY"
    ).length;

    const totalSells = transactions.filter(
        (transaction) => transaction.type === "SELL"
    ).length;

    const visibleTransactions = showAllTransactions
        ? transactions
        : transactions.slice(0, RECENT_LIMIT);

    return (
        <section className="status-card paper-trading">
            <div className="paper-trading__header">
                <div>
                    <h2>Paper Trading Portfolio</h2>
                    <p className="paper-trading__subtitle">
                        Practice trading with virtual money.
                    </p>
                </div>

                <span className="paper-trading__badge">
                    SIMULATION
                </span>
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
                    <label htmlFor="paper-price">
                        Price per share (₹)
                    </label>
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
                        onChange={(event) =>
                            setQuantity(event.target.value)
                        }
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

            {/* PORTFOLIO HOLDINGS */}
            <div className="paper-trading__section">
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
                                {Object.entries(holdings).map(
                                    ([stockSymbol, holding]) => (
                                        <tr key={stockSymbol}>
                                            <td>{stockSymbol}</td>
                                            <td>{holding.quantity}</td>
                                            <td>
                                                {formatMoney(
                                                    holding.averagePrice
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* TRANSACTION HISTORY */}
            <div className="paper-trading__history">
                <div className="paper-trading__history-header">
                    <div>
                        <h3>Transaction History</h3>
                        <p className="paper-trading__history-subtitle">
                            Track your paper trading activity.
                        </p>
                    </div>

                    <div className="paper-trading__history-actions">
                        <button
                            type="button"
                            className="paper-trading__history-toggle"
                            onClick={() => setHistoryVisible((current) => !current)}
                        >
                            {historyVisible ? "Hide History" : "Show History"}
                        </button>

                        {historyVisible && transactions.length > RECENT_LIMIT && (
                            <button
                                type="button"
                                className="paper-trading__history-toggle"
                                onClick={() =>
                                    setShowAllTransactions((current) => !current)
                                }
                            >
                                {showAllTransactions
                                    ? "Show Recent"
                                    : "Show All"}
                            </button>
                        )}

                        {historyVisible && transactions.length > 0 && (
                            <button
                                type="button"
                                className="paper-trading__clear"
                                onClick={handleClearHistory}
                            >
                                Clear History
                            </button>
                        )}
                    </div>
                </div>

                {historyVisible && (
                    <div className="paper-trading__history-content">
                        <div className="paper-trading__summary">
                            <div className="paper-trading__summary-card">
                                <span>Total Transactions</span>
                                <strong>{transactions.length}</strong>
                            </div>

                            <div className="paper-trading__summary-card">
                                <span>Total Buys</span>
                                <strong>{totalBuys}</strong>
                            </div>

                            <div className="paper-trading__summary-card">
                                <span>Total Sells</span>
                                <strong>{totalSells}</strong>
                            </div>
                        </div>

                        {transactions.length === 0 ? (
                            <p className="paper-trading__empty">
                                No transactions yet. Your trading activity
                                will appear here.
                            </p>
                        ) : (
                            <>
                                <div className="paper-trading__table-wrap">
                                    <table className="paper-trading__transaction-table">
                                        <thead>
                                            <tr>
                                                <th>Time</th>
                                                <th>Type</th>
                                                <th>Symbol</th>
                                                <th>Quantity</th>
                                                <th>Price</th>
                                                <th>Total</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {visibleTransactions.map(
                                                (transaction) => (
                                                    <tr key={transaction.id}>
                                                        <td>{transaction.time}</td>
                                                        <td>
                                                            <span
                                                                className={`paper-trading__type paper-trading__type--${transaction.type.toLowerCase()}`}
                                                            >
                                                                {transaction.type}
                                                            </span>
                                                        </td>
                                                        <td>{transaction.symbol}</td>
                                                        <td>{transaction.quantity}</td>
                                                        <td>
                                                            {formatMoney(transaction.price)}
                                                        </td>
                                                        <td>
                                                            {formatMoney(transaction.total)}
                                                        </td>
                                                        <td>
                                                            <button
                                                                type="button"
                                                                className="paper-trading__delete"
                                                                onClick={() =>
                                                                    handleDeleteTransaction(
                                                                        transaction.id
                                                                    )
                                                                }
                                                                aria-label={`Delete ${transaction.type} transaction for ${transaction.symbol}`}
                                                                title="Delete this history record"
                                                            >
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {!showAllTransactions &&
                                    transactions.length > RECENT_LIMIT && (
                                        <p className="paper-trading__history-note">
                                            Showing the latest {RECENT_LIMIT} of{" "}
                                            {transactions.length} transactions.
                                        </p>
                                    )}
                            </>
                        )}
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
