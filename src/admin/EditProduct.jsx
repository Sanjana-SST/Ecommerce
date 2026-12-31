 
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AdminDashboard.css";
 
const API_URL = "http://127.0.0.1:8000/api/products";
const CATEGORY_URL = "http://127.0.0.1:8000/api/categories";
 
function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
 
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
 
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
    status: true
  });
 
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");
 
        const [productResponse, categoryResponse] =
          await Promise.all([
            fetch(`${API_URL}/${id}`),
            fetch(CATEGORY_URL)
          ]);
 
        if (!productResponse.ok) {
          throw new Error("Unable to load product.");
        }
 
        if (!categoryResponse.ok) {
          throw new Error("Unable to load categories.");
        }
 
        const product = await productResponse.json();
        const categoryData = await categoryResponse.json();
 
        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.categories || []
        );
 
        setForm({
          name: product.name || "",
          description: product.description || "",
          price: product.price ?? "",
          category: product.category || "",
          image: product.image || "",
          stock: product.stock ?? 0,
          status: product.status === true ||
            product.status === 1 ||
            product.status === "active"
        });
 
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
 
    loadData();
  }, [id]);
 
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
 
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }
 
  async function handleSubmit(e) {
    e.preventDefault();
 
    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category ||
      !form.image.trim() ||
      form.price === "" ||
      form.stock === ""
    ) {
      setError("Please fill all fields.");
      return;
    }
 
    if (
      Number(form.price) <= 0 ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      setError("Enter valid price and stock quantity.");
      return;
    }
 
    try {
      setSaving(true);
      setError("");
 
      const updatedProduct = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        stock: Number(form.stock),
        status: form.status
      };
 
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedProduct)
      });
 
      const data = await response.json();
 
      if (!response.ok) {
        throw new Error(data.detail || "Product update failed.");
      }
 
      window.dispatchEvent(new Event("productsUpdated"));
 
      navigate("/admin/products");
 
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }
 
  if (loading) {
    return (
      <div className="edit-product-page">
        <p>Loading product...</p>
      </div>
    );
  }
 
  return (
    <div className="edit-product-page">
 
      <div className="edit-product-heading">
        <div>
          <h1>Edit Product</h1>
          <p>Update your product information</p>
        </div>
      </div>
 
      {error && (
        <div className="edit-product-error">
          {error}
        </div>
      )}
 
      <form
        className="edit-product-form"
        onSubmit={handleSubmit}
      >
 
        <div className="edit-form-group">
          <label>Product Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
          />
        </div>
 
        <div className="edit-form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Enter product description"
            rows="4"
            required
          />
        </div>
 
        <div className="edit-form-row">
 
          <div className="edit-form-group">
            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
            />
          </div>
 
          <div className="edit-form-group">
            <label>Stock Quantity</label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              min="0"
              step="1"
              required
            />
          </div>
 
        </div>
 
        <div className="edit-form-group">
          <label>Select Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
 
            {form.category &&
              !categories.some(
                cat => cat.name === form.category
              ) && (
                <option value={form.category}>
                  {form.category}
                </option>
              )}
 
            {categories.map(category => (
              <option
                key={category.id}
                value={category.name}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>
 
        <div className="edit-form-group">
          <label>Product Image URL</label>
          <input
            type="url"
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="Enter image URL"
            required
          />
        </div>
 
        <div className="edit-product-status">
          <label>
            <input
              type="checkbox"
              name="status"
              checked={form.status}
              onChange={handleChange}
            />
            <span>Active Product</span>
          </label>
        </div>
 
        <div className="edit-product-actions">
 
          <button
            type="submit"
            className="edit-update-btn"
            disabled={saving}
          >
            {saving ? "Updating..." : "Update Product"}
          </button>
 
          <button
            type="button"
            className="edit-cancel-btn"
            onClick={() => navigate("/admin/products")}
            disabled={saving}
          >
            Cancel
          </button>
 
        </div>
 
      </form>
    </div>
  );
}
 
export default EditProduct;
 
 