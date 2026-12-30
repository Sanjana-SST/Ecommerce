
import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000/api/orders";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // FETCH ORDERS
  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch orders");
      }

      const data = await response.json();
      setOrders(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL LOAD
  // INITIAL LOAD
useEffect(() => {
  const handleOrderUpdate = () => {
    fetchOrders();
  };

  // Fetch orders asynchronously
  const timer = setTimeout(() => {
    fetchOrders();
  }, 0);

  window.addEventListener("ordersUpdated", handleOrderUpdate);

  return () => {
    clearTimeout(timer);
    window.removeEventListener(
      "ordersUpdated",
      handleOrderUpdate
    );
  };
}, [fetchOrders]);

  // UPDATE STATUS IN DATABASE
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await fetch(
        `${API_URL}/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update order status"
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? data : order
        )
      );

      window.dispatchEvent(new Event("ordersUpdated"));

    } catch (err) {
      setError(err.message);
      await fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN");
  };

  // FORMAT CURRENCY
  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  // PRODUCT NAMES
  const getProductNames = (order) => {
    if (!order.items || order.items.length === 0) {
      return "No products";
    }

    return order.items
      .map(
        (item) =>
          `${item.product_name} (x${item.quantity})`
      )
      .join(", ");
  };

  return (
    <div className="admin-orders">

      <h2>Order Management</h2>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {loading ? (
        <p className="dashboard-loading">
          Loading orders...
        </p>
      ) : (

        <div className="orders-table-container">

          <table className="orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Phone</th>
                <th>Total</th>
                <th>Order Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {orders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="orders-empty">
                    No orders found
                  </td>
                </tr>
              ) : (

                orders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      {order.order_number || `#${order.id}`}
                    </td>

                    <td>
                      {order.customer_name || "N/A"}
                    </td>

                    <td>
                      {getProductNames(order)}
                    </td>

                    <td>
                      {order.phone || "N/A"}
                    </td>

                    <td>
                      ₹{formatCurrency(order.total_amount)}
                    </td>

                    <td>
                      {formatDate(order.order_date)}
                    </td>

                    <td>
                      <select
                        className={`order-status-select ${(
                          order.status || "Placed"
                        ).toLowerCase()}`}
                        value={order.status || "Placed"}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Placed">Placed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      {updatingId === order.id && (
                        <small> Updating...</small>
                      )}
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

export default AdminOrders;
