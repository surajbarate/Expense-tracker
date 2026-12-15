import api from "../api/axios";

const validateExpensePage = (page) => {
    if (
        !Array.isArray(page?.content) ||
        !Number.isInteger(page.totalPages) ||
        !Number.isInteger(page.totalElements)
    ) {
        throw new Error("Unexpected expenses response: expected a paginated list.");
    }

    return page;
};

export const getExpenses = async (page = 0, size = 10) => {
    const response = await api.get("/expenses", {
        params: { page, size }
    });
    return validateExpensePage(response.data);
};

export const getAllExpenses = async () => {
    const pageSize = 100;
    const firstPage = await getExpenses(0, pageSize);
    const expenses = [...firstPage.content];

    for (let page = 1; page < firstPage.totalPages; page += 1) {
        const expensePage = await getExpenses(page, pageSize);
        expenses.push(...expensePage.content);
    }

    return expenses;
};

export const createExpense = async (expense) => {
    const response = await api.post("/expenses/create", expense);
    return response.data;
};

export const updateExpense = async (id, expense) => {
    const response = await api.put(`/expenses/update/${id}`, expense);
    return response.data;
};

export const deleteExpense = async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    return response.data;
};