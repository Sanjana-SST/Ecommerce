
import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000/api";

// Handle different response formats from FastAPI
const getList = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

// Sort newest records first
const sortNewest = (items, dateFields = []) => {
  return [...items].sort((a, b) => {
    const getDate = (item) => {
      for (const field of dateFields) {
        if (item[field]) {
          const date = Date.parse(item[field]);

          if (Number.isFinite(date)) return date;
        }
      }

      return null;
    };

    const dateA = getDate(a);
    const dateB = getDate(b);

    if (dateA !== null && dateB !== null && dateA !== dateB) {
      return dateB - dateA;
    }

    const idA = Number(a.id);
    const idB = Number(b.id);

    if (Number.isFinite(idA) && Number.isFinite(idB)) {
      return idB - idA;
    }

    if (dateA !== null && dateB === null) return -1;
    if (dateA === null && dateB !== null) return 1;

    return 0;
  });
};

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [productError, setProductError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [orderError, setOrderError] = useState("");

  // Error Message Handler
  const getErrorMessage = (error) => {
    if (typeof error === "string") return error;

    if (error?.detail) {
      return typeof error.detail === "string"
        ? error.detail
        : JSON.stringify(error.detail);
    }

    if (error?.message) return error.message;

    return "Something went wrong. Please try again.";
  };

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        fetch(`${API_URL}/products/`),
        fetch(`${API_URL}/categories`),
        fetch(`${API_URL}/orders`)
      ]);

      const updateData = async (
        result,
        setter,
        errorSetter,
        keys,
        label
      ) => {
        if (result.status === "rejected") {
          console.error(`${label} API Error:`, result.reason);
          errorSetter(getErrorMessage(result.reason));
          return;
        }

        try {
          const response = result.value;
          const data = await response.json();

          if (!response.ok) {
            throw data;
          }

          setter(getList(data, keys));
          errorSetter("");
        } catch (error) {
          console.error(`${label} API Error:`, error);
          errorSetter(getErrorMessage(error));
        }
      };

      await Promise.all([
        updateData(
          results[0],
          setProducts,
          setProductError,
          ["products"],
          "Products"
        ),
        updateData(
          results[1],
          setCategories,
          setCategoryError,
          ["categories"],
          "Categories"
        ),
        updateData(
          results[2],
          setOrders,
          setOrderError,
          ["orders"],
          "Orders"
        )
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Automatic Dashboard Updates
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchDashboardData();
    }, 0);

    const handleCategoryUpdate = () => {
      fetchDashboardData();
    };

    const handleProductUpdate = () => {
      fetchDashboardData();
    };

    const handleOrderUpdate = () => {
      fetchDashboardData();
    };

    window.addEventListener(
      "categoriesUpdated",
      handleCategoryUpdate
    );

    window.addEventListener(
      "productsUpdated",
      handleProductUpdate
    );

    window.addEventListener(
      "ordersUpdated",
      handleOrderUpdate
    );

    // Refresh every 10 seconds
    const interval = window.setInterval(() => {
      fetchDashboardData();
    }, 10000);

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener(
        "categoriesUpdated",
        handleCategoryUpdate
      );

      window.removeEventListener(
        "productsUpdated",
        handleProductUpdate
      );

      window.removeEventListener(
        "ordersUpdated",
        handleOrderUpdate
      );

      window.clearInterval(interval);
    };
  }, [fetchDashboardData]);

  // Dashboard Calculations
  const totalProducts = products.length;

  const activeProducts = products.filter((product) =>
    product.status === "active" ||
    product.is_active === true ||
    product.status === true
  ).length;

  const totalCategories = categories.length;

  const totalOrders = orders.length;

  const pendingOrders = orders.filter((order) => {
    const status = String(order.status || "").toLowerCase();

    return status === "pending" || status === "placed";
  }).length;

  const deliveredOrders = orders.filter(
    (order) =>
      String(order.status || "").toLowerCase() === "delivered"
  ).length;

  // Format Date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN");
  };

  // Latest 5 Products
  const recentProducts = sortNewest(
    products,
    ["created_at", "createdAt"]
  ).slice(0, 5);

  // Latest 5 Orders
  const recentOrders = sortNewest(
    orders,
    ["created_at", "order_date", "createdAt"]
  ).slice(0, 5);

  // Loading Screen
  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="dashboard-loading">
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  // Dashboard Statistics
  const dashboardStats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: "📦",
      color: "blue"
    },
    {
      title: "Active Products",
      value: activeProducts,
      icon: "✅",
      color: "green"
    },
    {
      title: "Total Categories",
      value: totalCategories,
      icon: "📂",
      color: "purple"
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: "🛒",
      color: "yellow"
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: "⏳",
      color: "orange"
    },
    {
      title: "Delivered Orders",
      value: deliveredOrders,
      icon: "🚚",
      color: "teal"
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>
            Welcome back! Here's your ShopEase store overview.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDashboardData(true)}
          className="dashboard-refresh-btn"
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh Data"}
        </button>
      </div>

      {/* API Errors */}
      {productError && (
        <p className="dashboard-error">
          Products: {productError}
        </p>
      )}

      {categoryError && (
        <p className="dashboard-error">
          Categories: {categoryError}
        </p>
      )}

      {orderError && (
        <p className="dashboard-error">
          Orders: {orderError}
        </p>
      )}

      {/* Statistics Cards */}
      <div className="dashboard-cards">
        {dashboardStats.map((stat) => (
          <div
            className={`dashboard-card ${stat.color}`}
            key={stat.title}
          >
            <div className="dashboard-card-icon">
              {stat.icon}
            </div>

            <div className="dashboard-card-content">
              <h3>{stat.title}</h3>
              <p>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <section className="dashboard-section">

        <div className="dashboard-section-header">
          <h3>Recent Products</h3>
          <span>{totalProducts} Products</span>
        </div>

        {recentProducts.length === 0 ? (
          <p className="dashboard-empty">
            No products available.
          </p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentProducts.map((product) => {
                  const isActive =
                    product.status === "active" ||
                    product.status === true ||
                    product.is_active === true;

                  return (
                    <tr key={product.id}>
                      <td>{product.id}</td>

                      <td>
                        <strong>{product.name}</strong>

                      
                      </td>

                      <td>
                        {product.category_name ||
                          product.category ||
                          "N/A"}
                      </td>

                      <td>
                        ₹{Number(
                          product.price || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>{product.stock ?? 0}</td>

                      <td>
                        <span
                          className={`order-status ${
                            isActive ? "active" : "inactive"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}
      </section>

      {/* Recent Orders */}
      <section className="dashboard-section">

        <div className="dashboard-section-header">
          <h3>Recent Orders</h3>
          <span>{totalOrders} Orders</span>
        </div>

        {recentOrders.length === 0 ? (
          <p className="dashboard-empty">
            No orders available.
          </p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong>
                        {order.order_number || order.id}
                      </strong>
                    </td>

                    <td>
                      {order.customer_name || "N/A"}
                    </td>

                    <td>
                      {formatDate(
                        order.order_date || order.created_at
                      )}
                    </td>

                    <td>
                      ₹{Number(
                        order.total_amount ?? order.total ?? 0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`order-status ${String(
                          order.status || ""
                        ).toLowerCase()}`}
                      >
                        {order.status || "N/A"}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default AdminDashboard;
