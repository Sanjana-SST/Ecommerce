
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import OrderSummary from "../components/checkout/OrderSummary";
import { placeOrder } from "../services/orderService";

function Checkout() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cartItems.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0
  );

  // Temporary delivery charge
  const deliveryCharge = cartItems.length > 0 ? 50 : 0;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit phone number.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (formData.address.trim().length < 10) {
      newErrors.address = "Enter your complete delivery address.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    if (cartItems.length === 0) {
      setApiError("Your cart is empty.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    const orderData = {
      customer_name: formData.fullName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      delivery_address: formData.address.trim(),
      items: cartItems.map((item) => ({
        product_id: Number(item.id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      setIsSubmitting(true);

      const response = await placeOrder(orderData);
      const order = response.data;

      localStorage.setItem(
        "currentCustomerEmail",
        formData.email.trim()
      );

      clearCart();

      navigate(`/order-success/${order.id}`, {
        state: { order },
      });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Unable to place your order. Please try again.";

      setApiError(
        Array.isArray(message)
          ? message.map((item) => item.msg).join(", ")
          : message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Your cart is empty
        </h2>

        <p className="mt-3 text-gray-500">
          Add products to your cart before checkout.
        </p>

        <Link
          to="/products"
          className="mt-6 inline-block rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-purple-700">
            Secure Checkout
          </p>

          <h1 className="text-3xl font-bold text-gray-900">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Enter your details to complete your order.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-8 lg:grid-cols-3"
        >
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
              <h2 className="mb-6 text-xl font-bold text-gray-900">
                Delivery Information
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block font-medium text-gray-700">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100"
                    placeholder="Enter your full name"
                  />

                  {errors.fullName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength={10}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100"
                    placeholder="10-digit phone number"
                  />

                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100"
                    placeholder="Enter your email"
                  />

                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block font-medium text-gray-700">
                    Complete Delivery Address
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100"
                    placeholder="House number, street, city, state and PIN code"
                  />

                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.address}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {apiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {apiError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-purple-700 px-6 py-4 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>
          </div>

          <div>
            <OrderSummary
              subtotal={subtotal}
              deliveryCharge={deliveryCharge}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
