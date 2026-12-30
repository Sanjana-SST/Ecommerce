
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getOrderById } from "../services/orderService";

function OrderSuccess() {
  const { id } = useParams();
  const location = useLocation();

  const existingOrder = location.state?.order;

  const [order, setOrder] = useState(existingOrder || null);
  const [loading, setLoading] = useState(!existingOrder);
  const [error, setError] = useState("");

  useEffect(() => {
    if (existingOrder) {
      return;
    }

    let isMounted = true;

    const fetchOrder = async () => {
      try {
        const response = await getOrderById(id);

        if (isMounted) {
          setOrder(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load order details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      isMounted = false;
    };
  }, [id, existingOrder]);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-20 text-center">
        <p className="text-lg text-gray-600">
          Loading order details...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Order details not found
        </h2>

        <p className="mt-3 text-gray-500">
          {error || "Please check your order history."}
        </p>

        <Link
          to="/my-orders"
          className="mt-6 inline-block rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
        >
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md md:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
              ✓
            </div>

            <h1 className="mt-5 text-3xl font-bold text-gray-900">
              Order Placed Successfully!
            </h1>

            <p className="mt-3 text-gray-500">
              Thank you for shopping with ShopEase.
            </p>

            <p className="mt-6 text-sm text-gray-500">
              Your Order Number
            </p>

            <h2 className="mt-1 text-xl font-bold text-purple-700">
              {order.order_number}
            </h2>

            <span className="mt-3 inline-block rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
              {order.status || "Placed"}
            </span>
          </div>

          <hr className="my-8 border-gray-200" />

          <div className="space-y-3">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Order Items
            </h2>

            {order.items?.map((item) => (
              <div
                key={item.product_id}
                className="flex flex-wrap justify-between gap-3 text-sm"
              >
                <span className="text-gray-600">
                  {item.product_name} × {item.quantity}
                </span>

                <span className="font-semibold text-gray-800">
                  {formatPrice(item.line_total)}
                </span>
              </div>
            ))}
          </div>

          <hr className="my-8 border-gray-200" />

          <div className="space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Delivery Charge</span>
              <span>{formatPrice(order.delivery_charge)}</span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
              <span>Grand Total</span>
              <span className="text-purple-700">
                {formatPrice(order.total_amount)}
              </span>
            </div>
          </div>

          <hr className="my-8 border-gray-200" />

          <div className="space-y-2">
            <h2 className="font-bold text-gray-900">
              Delivery Information
            </h2>

            <p className="text-sm text-gray-600">
              {order.customer_name}
            </p>

            <p className="text-sm text-gray-600">
              {order.phone}
            </p>

            <p className="text-sm text-gray-600">
              {order.email}
            </p>

            <p className="text-sm text-gray-600">
              {order.delivery_address}
            </p>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Order Date: {formatDate(order.order_date)}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/my-orders"
              className="rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
            >
              View My Orders
            </Link>

            <Link
              to="/products"
              className="rounded-lg border border-purple-700 px-6 py-3 font-semibold text-purple-700 transition hover:bg-purple-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
