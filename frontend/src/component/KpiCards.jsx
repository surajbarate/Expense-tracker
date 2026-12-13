function KpiCards({ expenses = [] }) {
    // 1. Total All-Time Spending
    const totalAllTime = expenses.reduce((sum, item) => {
        const amount = Number(item.amount);
        return sum + (Number.isNaN(amount) ? 0 : amount);
    }, 0);

    // 2. Spending This Month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthTotal = expenses.reduce((sum, item) => {
        const rawDate = item.expenseDate || item.expensDate || item.createdAt || item.created_at;
        if (!rawDate) return sum;
        const d = new Date(rawDate);
        if (!Number.isNaN(d.getTime()) && d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            const amount = Number(item.amount);
            return sum + (Number.isNaN(amount) ? 0 : amount);
        }
        return sum;
    }, 0);

    // 3. Top Spending Category
    const categoryTotals = {};
    expenses.forEach((item) => {
        const categoryName = item.category?.categoryName || item.categoryName || "Uncategorized";
        const amount = Number(item.amount) || 0;
        categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + amount;
    });

    let topCategory = "None";
    let topCategoryAmount = 0;
    Object.entries(categoryTotals).forEach(([catName, total]) => {
        if (total > topCategoryAmount) {
            topCategory = catName;
            topCategoryAmount = total;
        }
    });

    // 4. Total Count of Transactions
    const totalCount = expenses.length;

    const formatCurrency = (val) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(val);
    };

    const currentMonthName = now.toLocaleString("default", { month: "long" });

    return (
        <section className="kpi-grid" aria-label="Key Performance Indicators">
            <div className="kpi-card">
                <div className="kpi-header">
                    <span className="kpi-label">Total Spent</span>
                    <span className="kpi-icon" aria-hidden="true">💳</span>
                </div>
                <div className="kpi-value">{formatCurrency(totalAllTime)}</div>
                <div className="kpi-subtext">All-time total expenses</div>
            </div>

            <div className="kpi-card">
                <div className="kpi-header">
                    <span className="kpi-label">This Month</span>
                    <span className="kpi-icon" aria-hidden="true">📅</span>
                </div>
                <div className="kpi-value">{formatCurrency(thisMonthTotal)}</div>
                <div className="kpi-subtext">Spent in {currentMonthName}</div>
            </div>

            <div className="kpi-card">
                <div className="kpi-header">
                    <span className="kpi-label">Top Category</span>
                    <span className="kpi-icon" aria-hidden="true">🏷️</span>
                </div>
                <div className="kpi-value kpi-category-name">{topCategory}</div>
                <div className="kpi-subtext">
                    {topCategoryAmount > 0 ? formatCurrency(topCategoryAmount) : "No expenses yet"}
                </div>
            </div>

            <div className="kpi-card">
                <div className="kpi-header">
                    <span className="kpi-label">Transactions</span>
                    <span className="kpi-icon" aria-hidden="true">🧾</span>
                </div>
                <div className="kpi-value">{totalCount}</div>
                <div className="kpi-subtext">Total recorded entries</div>
            </div>
        </section>
    );
}

export default KpiCards;
