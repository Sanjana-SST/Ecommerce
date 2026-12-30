
import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000/api/categories";

function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // FETCH CATEGORIES
  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL LOAD
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();

        if (!cancelled) {
          setCategories(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // NOTIFY OTHER COMPONENTS
  const notifyCategoryUpdate = () => {
    window.dispatchEvent(new Event("categoriesUpdated"));
  };

  // ADD OR UPDATE CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = categoryName.trim();

    if (!name) {
      setError("Please enter category name");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = editId
        ? `${API_URL}/${editId}`
        : API_URL;

      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to save category"
        );
      }

      setCategoryName("");
      setEditId(null);

      await fetchCategories();
      notifyCategoryUpdate();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT CATEGORY
  const handleEdit = (category) => {
    setCategoryName(category.name);
    setEditId(category.id);
    setError("");
  };

  // ACTIVATE / DEACTIVATE CATEGORY
  const handleStatusChange = async (category) => {
    try {
      setError("");

      const newStatus = !category.is_active;

      const response = await fetch(
        `${API_URL}/${category.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: category.name,
            is_active: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update category status"
        );
      }

      setCategories((prevCategories) =>
        prevCategories.map((item) =>
          item.id === category.id ? data : item
        )
      );

      notifyCategoryUpdate();
    } catch (err) {
      setError(err.message);
      await fetchCategories();
    }
  };

  // CANCEL EDIT
  const handleCancel = () => {
    setCategoryName("");
    setEditId(null);
    setError("");
  };

  return (
    <div className="category-management">

      <h2>Category Management</h2>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* CATEGORY FORM */}
      <form
        className="category-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Enter category name"
          value={categoryName}
          onChange={(e) =>
            setCategoryName(e.target.value)
          }
        />

        <button
          type="submit"
          disabled={saving}
          className="category-submit-btn"
        >
          {saving
            ? "Saving..."
            : editId
            ? "Update Category"
            : "Add Category"}
        </button>

        {editId && (
          <button
            type="button"
            className="category-cancel-btn"
            onClick={handleCancel}
          >
            Cancel
          </button>
        )}
      </form>

      {/* CATEGORY TABLE */}
      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <div className="category-table-wrapper">

          <table className="category-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="4">
                    No categories found
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr key={category.id}>

                    <td>{category.id}</td>

                    <td>{category.name}</td>

                    <td>
                      <span
                        className={
                          category.is_active
                            ? "category-active"
                            : "category-inactive"
                        }
                      >
                        {category.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">

                        <button
                          type="button"
                          className="category-edit-btn"
                          onClick={() =>
                            handleEdit(category)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className={
                            category.is_active
                              ? "category-deactivate-btn"
                              : "category-activate-btn"
                          }
                          onClick={() =>
                            handleStatusChange(category)
                          }
                        >
                          {category.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      )}
    </div>
  );
}

export default CategoryManagement;
