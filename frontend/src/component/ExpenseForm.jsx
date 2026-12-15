import { useEffect, useState } from "react";

import { getCategories } from "../service/categoryService";
import {
    createExpense,
    deleteExpense,
    getExpenses,
    getAllExpenses,
    updateExpense
} from "../service/expenseService";
import { toast } from "react-toastify";
import { getErrorMessage } from "../utils/errorMessage";

const getTodayString = () => new Date().toISOString().split("T")[0];
const EXPENSES_PER_PAGE = 10;

function ExpenseForm({ onExpenseAdded, categoryRefreshKey, onExpensesUpdated }) {
    const [expenseDate, setExpenseDate] = useState(getTodayString);
    const [categories, setCategories] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [expenseRefreshKey, setExpenseRefreshKey] = useState(0);
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [notes, setNotes] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategoryId, setFilterCategoryId] = useState("");
    const [filterDateFrom, setFilterDateFrom] = useState("");
    const [filterDateTo, setFilterDateTo] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const formatDateOnly = (dateValue) => {
        if (!dateValue) return "N/A";
        if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            const [y, m, d] = dateValue.split("-");
            const dt = new Date(Number(y), Number(m) - 1, Number(d));
            return dt.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
        }
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return String(dateValue);
        return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    };

    const formatAmount = (amountValue) => {
        const numericAmount = Number(amountValue);
        return Number.isNaN(numericAmount) ? "0.00" : numericAmount.toFixed(2);
    };

    const normalizedSearchQuery = searchQuery.trim().toLowerCase();

    const filteredExpenses = expenses.filter((expense) => {
        const matchesSearch = `${expense.title || ""} ${expense.notes || ""} ${expense.category?.categoryName || expense.categoryName || ""}`
            .toLowerCase()
            .includes(normalizedSearchQuery);

        const expenseCategoryId = expense.category?.id ?? expense.categoryId;
        const matchesCategory = !filterCategoryId || String(expenseCategoryId) === filterCategoryId;

        const rawDate = expense.expenseDate || expense.expensDate || expense.created_at || expense.createdAt;
        let matchesDateFrom = true;
        let matchesDateTo = true;
        if (rawDate) {
            const d = new Date(typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
                ? rawDate + "T00:00:00"
                : rawDate);
            if (!Number.isNaN(d.getTime())) {
                if (filterDateFrom) {
                    const from = new Date(filterDateFrom + "T00:00:00");
                    matchesDateFrom = d >= from;
                }
                if (filterDateTo) {
                    const to = new Date(filterDateTo + "T23:59:59");
                    matchesDateTo = d <= to;
                }
            }
        } else {
            if (filterDateFrom || filterDateTo) {
                matchesDateFrom = false;
                matchesDateTo = false;
            }
        }

        return matchesSearch && matchesCategory && matchesDateFrom && matchesDateTo;
    });

    useEffect(() => {
        let isCurrentRequest = true;
        const loadExpensePage = async () => {
            try {
                setLoading(true);
                const expensePage = await getExpenses(page, EXPENSES_PER_PAGE);
                if (!isCurrentRequest) return;
                setExpenses(expensePage.content);
                setTotalPages(expensePage.totalPages);
                setTotalElements(expensePage.totalElements);
                if (page > 0 && page >= expensePage.totalPages) {
                    setPage(Math.max(0, expensePage.totalPages - 1));
                }
            } catch (error) {
                if (isCurrentRequest) {
                    toast.error(getErrorMessage(error, "Failed to load expenses."));
                }
            } finally {
                if (isCurrentRequest) setLoading(false);
            }
        };

        loadExpensePage();
        return () => {
            isCurrentRequest = false;
        };
    }, [page, expenseRefreshKey, categoryRefreshKey]);

    useEffect(() => {
        let isCurrentRequest = true;
        getCategories()
            .then((categoryData) => {
                if (isCurrentRequest) setCategories(categoryData);
            })
            .catch((error) => {
                if (isCurrentRequest) {
                    toast.error(getErrorMessage(error, "Failed to load categories."));
                }
            });

        return () => {
            isCurrentRequest = false;
        };
    }, [categoryRefreshKey]);

    useEffect(() => {
        let isCurrentRequest = true;
        getAllExpenses()
            .then((allExpenses) => {
                if (isCurrentRequest && onExpensesUpdated) {
                    onExpensesUpdated(allExpenses);
                }
            })
            .catch((error) => {
                if (isCurrentRequest) {
                    toast.error(getErrorMessage(error, "Failed to load expense analytics."));
                }
            });

        return () => {
            isCurrentRequest = false;
        };
    }, [expenseRefreshKey, onExpensesUpdated]);

    const resetForm = () => {
        setTitle("");
        setAmount("");
        setCategoryId("");
        setNotes("");
        setEditingId(null);
        setExpenseDate(getTodayString());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!categoryId) {
            toast.error("Please select a category.");
            return;
        }
        try {
            setSaving(true);
            const expense = {
                title,
                amount: Number(amount),
                category: { id: Number(categoryId) },
                expenseDate: expenseDate || null,
                notes
            };
            if (editingId) {
                await updateExpense(editingId, expense);
                toast.success("Expense updated.");
            } else {
                await createExpense(expense);
                toast.success("Expense added.");
                setPage(0);
            }
            resetForm();
            setExpenseRefreshKey((key) => key + 1);
            if (onExpenseAdded) onExpenseAdded();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to save expense."));
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (expense) => {
        setEditingId(expense.id);
        setTitle(expense.title || "");
        setAmount(expense.amount || "");
        setCategoryId(expense.category?.id || expense.categoryId || "");
        setNotes(expense.notes || "");
        let dateToSet = expense.expenseDate || expense.expensDate;
        if (!dateToSet && (expense.created_at || expense.createdAt)) {
            const raw = expense.created_at || expense.createdAt;
            const parsed = new Date(raw);
            if (!Number.isNaN(parsed.getTime())) {
                dateToSet = parsed.toISOString().split("T")[0];
            }
        }
        setExpenseDate(dateToSet || getTodayString());
        // scroll to form smoothly
        document.querySelector(".expense-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            setSaving(true);
            await deleteExpense(id);
            toast.success("Expense deleted.");
            setExpenseRefreshKey((key) => key + 1);
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to delete expense."));
        } finally {
            setSaving(false);
        }
    };

    const clearFilters = () => {
        setSearchQuery("");
        setFilterCategoryId("");
        setFilterDateFrom("");
        setFilterDateTo("");
    };

    const hasActiveFilters = searchQuery || filterCategoryId || filterDateFrom || filterDateTo;
    const totalFiltered = filteredExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

    return (
        <div className="expense-manager">
            {/* ── Add / Edit Form ── */}
            <div className="em-section-header">
                <h2>{editingId ? "✏️ Edit Expense" : "➕ Add Expense"}</h2>
                {editingId && (
                    <button type="button" className="btn-link" onClick={resetForm}>
                        Cancel Edit
                    </button>
                )}
            </div>

            <form className="expense-form" onSubmit={handleSubmit}>
                <div className="form-row">
                    <div className="form-field">
                        <label>Title</label>
                        <input
                            type="text"
                            placeholder="e.g. Grocery shopping"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label>Amount (₹)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-field">
                        <label>Category</label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.categoryName}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-field">
                        <label>Expense Date</label>
                        <input
                            type="date"
                            value={expenseDate}
                            onChange={(e) => setExpenseDate(e.target.value)}
                        />
                    </div>
                </div>
                <div className="form-field">
                    <label>Notes (optional)</label>
                    <textarea
                        placeholder="Any additional details..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-primary" disabled={saving}>
                        {saving ? "Saving..." : editingId ? "Update Expense" : "Add Expense"}
                    </button>
                    {editingId && (
                        <button type="button" className="btn-secondary" onClick={resetForm}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* ── Expense List ── */}
            <div className="em-section-header" style={{ marginTop: "32px" }}>
                <h2>📋 All Expenses</h2>
                {hasActiveFilters && (
                    <button type="button" className="btn-link" onClick={clearFilters}>
                        Clear Filters
                    </button>
                )}
            </div>

            {/* Filter Bar */}
            <div className="expense-filter-bar">
                <div className="filter-row">
                    <div className="filter-field filter-field--grow">
                        <label htmlFor="expense-search-input">🔍 Search</label>
                        <input
                            id="expense-search-input"
                            type="search"
                            placeholder="Title, notes, or category..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-field">
                        <label htmlFor="expense-category-filter">Category</label>
                        <select
                            id="expense-category-filter"
                            value={filterCategoryId}
                            onChange={(e) => setFilterCategoryId(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.categoryName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="filter-row">
                    <div className="filter-field">
                        <label htmlFor="expense-date-from">📅 From Date</label>
                        <input
                            id="expense-date-from"
                            type="date"
                            value={filterDateFrom}
                            max={filterDateTo || undefined}
                            onChange={(e) => setFilterDateFrom(e.target.value)}
                        />
                    </div>
                    <div className="filter-field">
                        <label htmlFor="expense-date-to">📅 To Date</label>
                        <input
                            id="expense-date-to"
                            type="date"
                            value={filterDateTo}
                            min={filterDateFrom || undefined}
                            onChange={(e) => setFilterDateTo(e.target.value)}
                        />
                    </div>
                    {hasActiveFilters && (
                        <div className="filter-field filter-field--align-end">
                            <label>&nbsp;</label>
                            <button type="button" className="btn-clear" onClick={clearFilters}>
                                ✕ Clear All
                            </button>
                        </div>
                    )}
                </div>

                {hasActiveFilters && expenses.length > 0 && (
                    <div className="filter-results-info">
                        Showing <strong>{filteredExpenses.length}</strong> of <strong>{expenses.length}</strong> expenses on this page
                        {filteredExpenses.length > 0 && (
                            <> &nbsp;·&nbsp; Total: <strong>₹{totalFiltered.toFixed(2)}</strong></>
                        )}
                    </div>
                )}
            </div>

            {/* Table */}
            {loading && expenses.length === 0 ? (
                <div className="em-state-msg">
                    <span className="state-icon">⏳</span>
                    <p>Loading expenses...</p>
                </div>
            ) : expenses.length === 0 ? (
                <div className="em-state-msg">
                    <span className="state-icon">📭</span>
                    <p>No expenses found. Add your first expense above.</p>
                </div>
            ) : filteredExpenses.length === 0 ? (
                <div className="em-state-msg">
                    <span className="state-icon">🔍</span>
                    <p>No expenses match your filters. <button type="button" className="btn-link inline-link" onClick={clearFilters}>Clear filters</button></p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="expense-table">
                        <thead>
                            <tr>

                                <th>Title</th>
                                <th style={{ width: "110px" }}>Amount</th>
                                <th style={{ width: "130px" }}>Category</th>
                                <th style={{ width: "120px" }}>Date</th>
                                <th>Notes</th>
                                <th style={{ width: "130px" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.map((expense) => (
                                <tr key={expense.id}>

                                    <td className="title-cell">{expense.title}</td>
                                    <td className="amount-cell">
                                        ₹{formatAmount(expense.amount)}
                                    </td>
                                    <td>
                                        <span className="category-badge">
                                            {expense.category?.categoryName || expense.categoryName || "N/A"}
                                        </span>
                                    </td>
                                    <td className="datetime-cell">
                                        {formatDateOnly(expense.expenseDate || expense.expensDate || expense.created_at || expense.createdAt)}
                                    </td>
                                    <td className="notes-cell">{expense.notes || <span className="no-notes">—</span>}</td>
                                    <td className="actions-cell">
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={() => handleEdit(expense)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() => handleDelete(expense.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalElements > 0 && (
                <nav className="expense-pagination" aria-label="Expense pages">
                    <span className="expense-pagination-summary">
                        Showing {page * EXPENSES_PER_PAGE + 1}-
                        {Math.min((page + 1) * EXPENSES_PER_PAGE, totalElements)} of {totalElements}
                    </span>
                    <div className="expense-pagination-controls">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
                            disabled={loading || page === 0}
                        >
                            Previous
                        </button>
                        <span>Page {page + 1} of {totalPages}</span>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setPage((currentPage) => currentPage + 1)}
                            disabled={loading || page >= totalPages - 1}
                        >
                            Next
                        </button>
                    </div>
                </nav>
            )}
        </div>
    );
}

export default ExpenseForm;
