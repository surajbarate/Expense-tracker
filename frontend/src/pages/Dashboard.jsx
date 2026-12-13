import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CategoryManager from "../component/CategoryManager";
import ExpenseForm from "../component/ExpenseForm";
import KpiCards from "../component/KpiCards";
import ExpenseCharts from "../component/ExpenseCharts";
import { logout } from "../service/authService";
import { toast } from "react-toastify";
import { getErrorMessage } from "../utils/errorMessage";

const Dashboard = () => {
    const [categoryRefreshKey, setCategoryRefreshKey] = useState(0);
    const [expenses, setExpenses] = useState([]);
    const navigate = useNavigate();

    const handleLogout = async () => {
        const refreshToken = sessionStorage.getItem("refreshToken");
        try {
            if (refreshToken) await logout(refreshToken);
            toast.success("Logged out successfully.");
        } catch (error) {
            toast.error(getErrorMessage(error, "Could not complete server logout."));
        } finally {
            sessionStorage.clear();
            navigate("/login");
        }
    };

    return (
        <main className="dashboard">
            {/* ── Header ── */}
            <header className="page-header">
                <div>
                    <h1>💰 Expense Manager</h1>
                    <p>Manage categories, track spending, and review analytics.</p>
                </div>
                <button type="button" className="logout-button" onClick={handleLogout}>
                    Logout
                </button>
            </header>

            {/* ── KPI Summary Cards ── */}
            <KpiCards expenses={expenses} />

            {/* ── Visual Analytics ── */}
            <ExpenseCharts expenses={expenses} />

            {/* ── Main Operations Grid: Categories | Expenses ── */}
            <div className="dashboard-grid">
                <section className="panel">
                    <CategoryManager
                        onCategoryChanged={() => setCategoryRefreshKey((key) => key + 1)}
                    />
                </section>

                <section className="panel">
                    <ExpenseForm
                        categoryRefreshKey={categoryRefreshKey}
                        onExpensesUpdated={setExpenses}
                    />
                </section>
            </div>
        </main>
    );
};

export default Dashboard;
