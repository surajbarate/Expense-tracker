import api from "../api/axios";

export const getCategories = async () => {
    const response = await api.get(
        "/expense_category"
    );

    return response.data;
};


export const createCategory = async (categoryName) => {
    const response = await api.post(
        "/expense_category",
        {
            categoryName: categoryName
        }
    );

    return response.data;
};


export const updateCategory = async (
    id,
    categoryName
) => {

    const response = await api.put(
        `/expense_category/${id}`,
        {
            categoryName: categoryName
        }
    );

    return response.data;
};


export const deleteCategory = async (id) => {

    const response = await api.delete(
        `/expense_category/${id}`
    );

    return response.data;
};