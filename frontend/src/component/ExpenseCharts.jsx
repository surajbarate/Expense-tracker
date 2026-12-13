import { useMemo, useState } from "react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

const PIE_COLORS = [
    "#4f46e5", // Indigo
    "#06b6d4", // Cyan
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#ec4899", // Pink
    "#8b5cf6", // Purple
    "#f97316", // Orange
    "#14b8a6"  // Teal
];

const FILTER_OPTIONS = [
    { label: "Today", value: "today" },
    { label: "Yesterday", value: "yesterday" },
    { label: "1 Week", value: "week" },
    { label: "This Month", value: "month" },
    { label: "All Time", value: "all" },
    { label: "Custom Range", value: "custom" }
];

const getTodayString = () => new Date().toISOString().split("T")[0];

function ExpenseCharts({ expenses = [] }) {
    const [timeFilter, setTimeFilter] = useState("all");
    const [customFrom, setCustomFrom] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return d.toISOString().split("T")[0];
    });
    const [customTo, setCustomTo] = useState(getTodayString);

    const filteredExpenses = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        let customStart = null;
        let customEnd = null;
        if (timeFilter === "custom") {
            if (customFrom) customStart = new Date(customFrom + "T00:00:00");
            if (customTo) {
                customEnd = new Date(customTo + "T23:59:59");
            }
        }

        return expenses.filter((item) => {
            const rawDate = item.expenseDate || item.expensDate || item.createdAt || item.created_at;
            if (!rawDate) return timeFilter === "all";
            const d = new Date(rawDate);
            if (Number.isNaN(d.getTime())) return timeFilter === "all";
            switch (timeFilter) {
                case "today": return d >= startOfToday && d <= now;
                case "yesterday": return d >= startOfYesterday && d < startOfToday;
                case "week": return d >= sevenDaysAgo && d <= now;
                case "month": return d >= startOfMonth && d <= now;
                case "custom": {
                    if (customStart && customEnd) return d >= customStart && d <= customEnd;
                    if (customStart) return d >= customStart;
                    if (customEnd) return d <= customEnd;
                    return true;
                }
                default: return true;
            }
        });
    }, [expenses, timeFilter, customFrom, customTo]);

    // Category Donut data
    const categoryData = useMemo(() => {
        const categoryMap = {};
        filteredExpenses.forEach((item) => {
            const catName = item.category?.categoryName || item.categoryName || "Uncategorized";
            const amt = Number(item.amount);
            if (!Number.isNaN(amt) && amt > 0) {
                categoryMap[catName] = (categoryMap[catName] || 0) + amt;
            }
        });
        return Object.entries(categoryMap).map(([name, value]) => ({
            name,
            value: Number(value.toFixed(2))
        }));
    }, [filteredExpenses]);

    // Trend Bar data
    const trendData = useMemo(() => {
        const trendMap = {};
        filteredExpenses.forEach((item) => {
            const rawDate = item.expenseDate || item.expensDate || item.createdAt || item.created_at;
            if (!rawDate) return;
            const d = new Date(rawDate);
            if (Number.isNaN(d.getTime())) return;

            let labelKey = "";
            let sortKey = 0;

            if (timeFilter === "today" || timeFilter === "yesterday") {
                labelKey = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
                sortKey = d.getTime();
            } else if (timeFilter === "week") {
                labelKey = d.toLocaleDateString([], { weekday: "short", day: "numeric" });
                sortKey = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            } else if (timeFilter === "month") {
                labelKey = d.toLocaleDateString([], { month: "short", day: "numeric" });
                sortKey = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            } else if (timeFilter === "custom") {
                // Group by day for custom range
                labelKey = d.toLocaleDateString([], { month: "short", day: "numeric" });
                sortKey = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            } else {
                labelKey = d.toLocaleString("default", { month: "short", year: "2-digit" });
                sortKey = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
            }

            const amt = Number(item.amount);
            if (!Number.isNaN(amt)) {
                if (!trendMap[labelKey]) {
                    trendMap[labelKey] = { label: labelKey, amount: 0, sortKey };
                }
                trendMap[labelKey].amount += amt;
            }
        });

        return Object.values(trendMap)
            .sort((a, b) => a.sortKey - b.sortKey)
            .map(({ label, amount }) => ({
                label,
                amount: Number(amount.toFixed(2))
            }));
    }, [filteredExpenses, timeFilter]);

    const formatCurrencyTooltip = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(value);

    const activeFilterLabel =
        timeFilter === "custom"
            ? `${customFrom || "..."} → ${customTo || "..."}`
            : FILTER_OPTIONS.find((f) => f.value === timeFilter)?.label || "All Time";

    const totalFilteredAmount = filteredExpenses.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
    );

    const getTrendXAxisLabel = () => {
        switch (timeFilter) {
            case "today":
            case "yesterday": return "Time of Day";
            case "week": return "Day (Last 7 Days)";
            case "month": return "Date (This Month)";
            case "custom": return "Date";
            default: return "Month";
        }
    };

    if (expenses.length === 0) {
        return (
            <div className="charts-empty-state">
                <p>📊 Visual analytics will appear here once you add your first expense below.</p>
            </div>
        );
    }

    return (
        <section className="charts-section" aria-label="Visual Analytics">
            {/* Filter Bar */}
            <div className="charts-filter-bar">
                <div className="filter-info">
                    <span className="filter-title">📊 Analysis Filter</span>
                    <span className="filter-badge">
                        {filteredExpenses.length} expense{filteredExpenses.length === 1 ? "" : "s"} &nbsp;·&nbsp; {formatCurrencyTooltip(totalFilteredAmount)}
                    </span>
                </div>

                <div className="filter-controls">
                    <div className="filter-buttons">
                        {FILTER_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                className={`filter-btn ${timeFilter === opt.value ? "active" : ""}`}
                                onClick={() => setTimeFilter(opt.value)}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {timeFilter === "custom" && (
                        <div className="custom-date-range">
                            <div className="date-range-row">
                                <div className="date-range-field">
                                    <label htmlFor="chart-from-date">From</label>
                                    <input
                                        id="chart-from-date"
                                        type="date"
                                        value={customFrom}
                                        max={customTo || getTodayString()}
                                        onChange={(e) => setCustomFrom(e.target.value)}
                                    />
                                </div>
                                <span className="date-range-sep">→</span>
                                <div className="date-range-field">
                                    <label htmlFor="chart-to-date">To</label>
                                    <input
                                        id="chart-to-date"
                                        type="date"
                                        value={customTo}
                                        min={customFrom}
                                        max={getTodayString()}
                                        onChange={(e) => setCustomTo(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {filteredExpenses.length === 0 ? (
                <div className="charts-no-data">
                    <p>
                        No expenses found for <strong>{activeFilterLabel}</strong>.{" "}
                        {timeFilter !== "all" && (
                            <>Try choosing <strong>All Time</strong> or a broader range.</>
                        )}
                    </p>
                </div>
            ) : (
                <div className="charts-grid">
                    {/* Donut Chart: Category Spending */}
                    <div className="chart-panel">
                        <div className="chart-header">
                            <div>
                                <h3>Spending by Category</h3>
                                <span className="chart-subtext">
                                    Category Distribution · {activeFilterLabel}
                                </span>
                            </div>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={270}>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={95}
                                        paddingAngle={3}
                                    >
                                        {categoryData.map((_, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={PIE_COLORS[index % PIE_COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={formatCurrencyTooltip} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Bar Chart: Spending Trend */}
                    <div className="chart-panel">
                        <div className="chart-header">
                            <div>
                                <h3>Spending Trend</h3>
                                <span className="chart-subtext">
                                    Grouped by {getTrendXAxisLabel()} · {activeFilterLabel}
                                </span>
                            </div>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={270}>
                                <BarChart
                                    data={trendData}
                                    margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis
                                        dataKey="label"
                                        tickLine={false}
                                        stroke="#6b7280"
                                        fontSize={12}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        stroke="#6b7280"
                                        fontSize={12}
                                        tickFormatter={(val) => `₹${val}`}
                                    />
                                    <Tooltip formatter={formatCurrencyTooltip} />
                                    <Bar
                                        dataKey="amount"
                                        fill="#4f46e5"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={48}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default ExpenseCharts;
