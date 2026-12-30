
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddProduct() {
  const navigate = useNavigate();

  const API_URL = "http://127.0.0.1:8000/api/products";

  // Load categories directly from localStorage
  const [categories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("categories") || "[]");
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
    status: true
  });

  const [error, setError] = useState("");

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "15px",
    boxSizing: "border-box"
  };

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  // Connect React to FastAPI and MySQL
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
      setError("Please fill all fields.");
      return;
    }

    if (
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0 ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Enter a valid price and stock quantity.");
      return;
    }

    const newProduct = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      image: form.image.trim(),
      stock: Number(form.stock),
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

      alert("Product added successfully to MySQL!");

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
        boxSizing: "border-box"
      }}
    >
      <h1
        style={{
          textAlign: "center",
          fontSize: "36px",
          marginBottom: "30px"
        }}
      >
        Add Product
      </h1>

      <div
        style={{
          maxWidth: "550px",
          margin: "0 auto",
          background: "#ffffff",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
        }}
      >
        {error && (
          <p style={{ color: "red", marginBottom: "15px" }}>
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
          <input
            style={inputStyle}
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            style={{
              ...inputStyle,
              minHeight: "110px",
              resize: "vertical"
            }}
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <input
            style={inputStyle}
            type="number"
            name="price"
            placeholder="Product Price"
            value={form.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />

          <select
            style={inputStyle}
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            style={inputStyle}
            type="url"
            name="image"
            placeholder="Product Image URL"
            value={form.image}
            onChange={handleChange}
            required
          />

          <input
            style={inputStyle}
            type="number"
            name="stock"
            placeholder="Stock Quantity"
            value={form.stock}
            onChange={handleChange}
            min="0"
            step="1"
            required
          />

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "15px"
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
            disabled={loading}
            style={{
              padding: "13px",
              background: loading ? "#93c5fd" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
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
              fontSize: "16px",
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
