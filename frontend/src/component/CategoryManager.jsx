import { useState, useEffect } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../service/categoryService";
import { toast } from "react-toastify";
import { getErrorMessage } from "../utils/errorMessage";

const CategoryManager = ({ onCategoryChanged }) => {
    const [categories, setCategories] = useState([]);
    const [categoryName, setCategoryName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    // get categories
    const loadCategories = async () => {
        try {
            setLoading(true);
            const data = await getCategories();
            setCategories(data);
        }
        catch (error) {
            toast.error(getErrorMessage(error, "Failed to load categories."));
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadCategories();
    }, []);


    // add or update category
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!categoryName.trim()) {
            toast.error("Category name cannot be empty.");
            return;
        }
        try {
            const isEditing = Boolean(editingId);
            if (editingId) {
                await updateCategory(editingId, categoryName);
            }
            else {
                await createCategory(categoryName);
            }
            toast.success(isEditing ? "Category updated." : "Category added.");
            setCategoryName("");
            setEditingId(null);
            await loadCategories();
            if (onCategoryChanged) {
                onCategoryChanged();
            }

        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to save category."));
        }
    }

    // edit category
    const handleEdit = (category) => {
        setEditingId(category.id);
        setCategoryName(category.categoryName);
    }

    // delete category
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this category?");
        if (!confirmDelete) {
            return;
        }
        try {
            await deleteCategory(id);
            toast.success("Category deleted.");
            await loadCategories();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to delete category."));
        }
    }

    return (
        <div className="category-manager">

            <h2>Category Management</h2>


            {/* ADD / EDIT CATEGORY */}

            <form className="category-form" onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Category name"
                    value={categoryName}
                    onChange={(e) =>
                        setCategoryName(
                            e.target.value
                        )
                    }
                />

                <button type="submit">

                    {editingId
                        ? "Update Category"
                        : "Add Category"}

                </button>

                {editingId && (

                    <button
                        type="button"
                        onClick={() => {

                            setEditingId(null);
                            setCategoryName("");

                        }}
                    >
                        Cancel
                    </button>

                )}

            </form>


            {/* CATEGORY LIST */}

            <h3>Your Categories</h3>

            {loading ? (

                <p>Loading categories...</p>

            ) : categories.length === 0 ? (

                <p>
                    No categories found.
                    Create your first category.
                </p>

            ) : (

                <ul>

                    {categories.map((category) => (

                        <li key={category.id}>

                            {category.categoryName}

                            <button
                                onClick={() =>
                                    handleEdit(
                                        category
                                    )
                                }
                            >
                                Edit
                            </button>

                            <button
                                onClick={() =>
                                    handleDelete(
                                        category.id
                                    )
                                }
                            >
                                Delete
                            </button>

                        </li>

                    ))}

                </ul>
            )}

        </div>
    );

}
export default CategoryManager
