
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000/api/products/";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch products.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error("Products API Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Initial product loading
  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const data = await response.json();

        if (!ignore) {
          setProducts(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          console.error("Products API Error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      ignore = true;
    };
  }, []);

  // Activate / Deactivate product
  const toggleProductStatus = async (product) => {
    if (updatingId !== null) return;

    const newStatus = !product.status;

    try {
      setUpdatingId(product.id);
      setError("");

      const response = await fetch(`${API_URL}${product.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update product status."
        );
      }

      // Update UI from database response
      setProducts((previousProducts) =>
        previousProducts.map((item) =>
          item.id === product.id ? data : item
        )
      );
    } catch (err) {
      console.error("Product Status Error:", err);
      setError(err.message || "Failed to update product status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="products-loading">
        <div className="products-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  const activeProducts = products.filter(
    (product) => product.status === true
  ).length;

  const inactiveProducts = products.length - activeProducts;

  return (
    <div className="admin-products">

      {/* Header */}
      <div className="admin-products-header">
        <div>
          <h1>Manage Products</h1>
          <p>Manage your store products and inventory.</p>
        </div>

        <Link
          to="/admin/products/new"
          className="add-product-btn"
        >
          <span>+</span> Add Product
        </Link>
      </div>

      {/* Error message */}
      {error && (
        <div className="products-error">
          <span>{error}</span>
          <button type="button" onClick={fetchProducts}>
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="product-stats">

        <div className="product-stat-card">
          <div className="product-stat-icon total-icon">▦</div>
          <div>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon active-icon">✓</div>
          <div>
            <p>Active Products</p>
            <h2>{activeProducts}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon inactive-icon">○</div>
          <div>
            <p>Inactive Products</p>
            <h2>{inactiveProducts}</h2>
          </div>
        </div>

      </div>

      {/* Products Table */}
      <div className="products-table-card">

        <div className="products-table-heading">
          <div>
            <h2>All Products</h2>
            <p>{products.length} products in your inventory</p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="products-empty">
            <div>▦</div>
            <h3>No products found</h3>
            <p>Add your first product to get started.</p>

            <Link
              to="/admin/products/new"
              className="add-product-btn"
            >
              + Add Product
            </Link>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">

              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>DESCRIPTION</th>
                  <th>PRICE</th>
                  <th>CATEGORY</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>

                    <td>
                      <div className="product-info">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="product-table-image"
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            No Image
                          </div>
                        )}

                        <div>
                          <strong>{product.name}</strong>
                          <span>#{product.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="product-description">
                      {product.description || "No description"}
                    </td>

                    <td className="product-price">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span className="product-category">
                        {product.category}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          Number(product.stock) > 0
                            ? "stock-available"
                            : "stock-empty"
                        }
                      >
                        {product.stock ?? 0}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.status
                            ? "product-status active"
                            : "product-status inactive"
                        }
                      >
                        <span className="status-dot"></span>
                        {product.status ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">

                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="edit-product-btn"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          className={
                            product.status
                              ? "deactivate-product-btn"
                              : "activate-product-btn"
                          }
                          onClick={() => toggleProductStatus(product)}
                          disabled={updatingId !== null}
                        >
                          {updatingId === product.id
                            ? "Updating..."
                            : product.status
                              ? "Deactivate"
                              : "Activate"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminProducts;
