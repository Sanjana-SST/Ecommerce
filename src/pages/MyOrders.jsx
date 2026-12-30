
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/orderService";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [email, setEmail] = useState(
    localStorage.getItem("currentCustomerEmail") || ""
  );
  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem("currentCustomerEmail"))
  );
  const [error, setError] = useState("");

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const fetchOrders = async (customerEmail) => {
    if (!customerEmail.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders(customerEmail.trim());

      setOrders(response.data);
      localStorage.setItem(
        "currentCustomerEmail",
        customerEmail.trim()
      );
    } catch (err) {
      setOrders([]);
      setError(
        err.response?.data?.detail ||
          "Unable to retrieve your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedEmail = localStorage.getItem("currentCustomerEmail");

    if (!savedEmail) return;

    let cancelled = false;

    getMyOrders(savedEmail)
      .then((response) => {
        if (!cancelled) {
          setOrders(response.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOrders([]);
          setError(
            err.response?.data?.detail ||
              "Unable to retrieve your orders. Please try again."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    fetchOrders(email);
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-purple-700">
            Your Purchases
          </p>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-gray-500">
            View your orders using your checkout email address.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-8 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-md sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your checkout email address"
            required
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60"
          >
            {loading ? "Loading..." : "Find My Orders"}
          </button>
        </form>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-600 shadow-md">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-md">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-4xl">
              📦
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              No Orders Found
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              No orders were found for this email address.
              Your purchases will appear here after checkout.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-block rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md transition hover:shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order Number
                    </p>

                    <h2 className="mt-1 font-bold text-gray-900">
                      {order.order_number}
                    </h2>
                  </div>

                  <span className="rounded-full bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700">
                    {order.status || "Placed"}
                  </span>
                </div>

                <hr className="my-5 border-gray-100" />

                <div className="mb-5 space-y-3">
                  {order.items?.map((item) => (
                    <div
                      key={item.product_id}
                      className="flex flex-wrap justify-between gap-3 text-sm"
                    >
                      <span className="text-gray-600">
                        {item.product_name} × {item.quantity}
                      </span>

                      <span className="font-medium text-gray-800">
                        {formatPrice(item.line_total)}
                      </span>
                    </div>
                  ))}
                </div>

                <hr className="my-5 border-gray-100" />

                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order Date
                    </p>

                    <p className="mt-1 font-medium text-gray-800">
                      {formatDate(order.order_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Total Amount
                    </p>

                    <p className="mt-1 text-lg font-bold text-purple-700">
                      {formatPrice(order.total_amount)}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <Link
                    to={`/order-success/${order.id}`}
                    className="text-sm font-semibold text-purple-700 transition hover:text-purple-800 hover:underline"
                  >
                    View Order Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
