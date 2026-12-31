
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function AddProduct() {
  const navigate = useNavigate();

  const API_URL = "http://127.0.0.1:8000/api/products";
  const CATEGORY_URL = "http://127.0.0.1:8000/api/categories";

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
    rating: "",
    reviews: "",
    specifications: "",
    discount: "",
    status: true
  });

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box",
    outline: "none",
    background: "#ffffff"
  };

  const labelStyle = {
    display: "block",
    fontSize: "14px",
    fontWeight: "600",
    color: "#172033",
    marginBottom: "7px"
  };

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch(CATEGORY_URL);

        if (!response.ok) {
          throw new Error("Failed to load categories.");
        }

        const data = await response.json();

        setCategories(
          Array.isArray(data) ? data : data.categories || []
        );
      } catch (err) {
        console.error("Category Error:", err);
        setError("Unable to load categories. Check your backend.");
      } finally {
        setCategoryLoading(false);
      }
    }

    fetchCategories();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.price ||
      !form.category ||
      !form.image.trim() ||
      form.stock === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);
    const rating = form.rating === "" ? 0 : Number(form.rating);
    const reviews = form.reviews === "" ? 0 : Number(form.reviews);
    const discount = form.discount === "" ? 0 : Number(form.discount);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      !Number.isFinite(rating) ||
      rating < 0 ||
      rating > 5 ||
      !Number.isInteger(reviews) ||
      reviews < 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      setError(
        "Please enter valid values. Rating: 0–5, Reviews: 0 or more, Discount: 0–100."
      );
      return;
    }

    let specifications;

    try {
      specifications = JSON.parse(form.specifications || "{}");

      if (
        specifications === null ||
        Array.isArray(specifications) ||
        typeof specifications !== "object"
      ) {
        throw new Error("Specifications must be a JSON object.");
      }
    } catch {
      setError(
        'Enter valid specifications JSON. Example: {"Color":"Black","Brand":"Samsung"}'
      );
      return;
    }

    const newProduct = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      category: form.category,
      image: form.image.trim(),
      stock,
      rating,
      reviews,
      specifications,
      discount,
      status: form.status
    };

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newProduct)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail
            ? typeof data.detail === "string"
              ? data.detail
              : JSON.stringify(data.detail)
            : "Failed to add product."
        );
      }

      window.dispatchEvent(new Event("productsUpdated"));
      navigate("/admin/products");

    } catch (err) {
      console.error("Add Product Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to FastAPI. Check whether your backend is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="admin-products"
      style={{
        padding: "30px",
        minHeight: "100vh",
        boxSizing: "border-box",
        background: "#f4f5f7"
      }}
    >
      <h1
        style={{
          textAlign: "center",
          fontSize: "32px",
          fontWeight: "800",
          color: "#172033",
          marginBottom: "30px"
        }}
      >
        Add Product
      </h1>

      <div
        style={{
          maxWidth: "650px",
          margin: "0 auto",
          background: "#ffffff",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
        }}
      >
        {error && (
          <p
            style={{
              color: "#dc2626",
              background: "#fee2e2",
              padding: "12px",
              borderRadius: "6px",
              fontSize: "14px"
            }}
          >
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            width: "100%"
          }}
        >
          <div>
            <label style={labelStyle}>Product Name *</label>
            <input
              style={inputStyle}
              name="name"
              placeholder="Enter product name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Description *</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "100px",
                resize: "vertical"
              }}
              name="description"
              placeholder="Enter product description"
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Price (₹) *</label>
            <input
              style={inputStyle}
              type="number"
              name="price"
              placeholder="Enter product price"
              value={form.price}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Category *</label>
            <select
              style={inputStyle}
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              disabled={categoryLoading}
            >
              <option value="">
                {categoryLoading ? "Loading categories..." : "Select category"}
              </option>

              {categories.map((category) => (
                <option
                  key={category.id ?? category.name}
                  value={category.name}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Product Image URL *</label>
            <input
              style={inputStyle}
              type="url"
              name="image"
              placeholder="Enter product image URL"
              value={form.image}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Stock Quantity *</label>
            <input
              style={inputStyle}
              type="number"
              name="stock"
              placeholder="Enter stock quantity"
              value={form.stock}
              onChange={handleChange}
              min="0"
              step="1"
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Rating (0–5)</label>
            <input
              style={inputStyle}
              type="number"
              name="rating"
              placeholder="Enter product rating"
              value={form.rating}
              onChange={handleChange}
              min="0"
              max="5"
              step="0.1"
            />
          </div>

          <div>
            <label style={labelStyle}>Reviews</label>
            <input
              style={inputStyle}
              type="number"
              name="reviews"
              placeholder="Enter number of reviews"
              value={form.reviews}
              onChange={handleChange}
              min="0"
              step="1"
            />
          </div>

          <div>
            <label style={labelStyle}>Specifications</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "120px",
                resize: "vertical",
                fontFamily: "monospace"
              }}
              name="specifications"
              placeholder={'Enter specifications in JSON format\nExample: {"Color":"Black","Brand":"Samsung"}'}
              value={form.specifications}
              onChange={handleChange}
            />
          </div>

          <div>
            <label style={labelStyle}>Discount (%)</label>
            <input
              style={inputStyle}
              type="number"
              name="discount"
              placeholder="Enter discount percentage"
              value={form.discount}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.01"
            />
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "14px",
              fontWeight: "600",
              color: "#172033"
            }}
          >
            <input
              type="checkbox"
              name="status"
              checked={form.status}
              onChange={handleChange}
            />
            Active Product
          </label>

          <button
            type="submit"
            disabled={loading || categoryLoading}
            style={{
              padding: "13px",
              background: loading ? "#a78bfa" : "#8000D7",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "15px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Saving..." : "Save Product"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            style={{
              padding: "13px",
              background: "#6b7280",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "15px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
