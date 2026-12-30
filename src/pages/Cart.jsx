
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

import CartItem from "../components/cart/CartItem";
import CartSummary from "../components/cart/CartSummary";

function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const subtotal = cartItems.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  const deliveryCharge = cartItems.length === 0 ? 0 : 50;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-purple-700">
            Shopping Bag
          </p>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Your Shopping Cart
          </h1>

          <p className="mt-2 text-gray-500">
            Review your selected products before proceeding to checkout.
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm md:py-20">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-purple-50 text-5xl">
              🛒
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Your cart is empty!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Looks like you haven't added anything to your cart yet.
              Explore our products and find something you love.
            </p>

            <div className="mt-8">
              <Link
                to="/products"
                className="inline-block rounded-lg bg-purple-700 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-purple-800"
              >
                Continue Shopping
              </Link>
            </div>

            <div className="mt-10 border-t border-gray-100 pt-6">
              <p className="text-sm text-gray-400">
                Your shopping journey starts here.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
              {cartItems.map((product) => (
                <CartItem
                  key={product.id}
                  product={product}
                  onIncrease={() =>
                    updateQuantity(
                      product.id,
                      product.quantity + 1
                    )
                  }
                  onDecrease={() =>
                    updateQuantity(
                      product.id,
                      product.quantity - 1
                    )
                  }
                  onRemove={() =>
                    removeFromCart(product.id)
                  }
                />
              ))}
            </div>

            <div>
              <CartSummary
                subtotal={subtotal}
                deliveryCharge={deliveryCharge}
              />

              <Link
                to="/checkout"
                className="mt-5 block rounded-lg bg-purple-700 px-6 py-3 text-center font-semibold text-white shadow-sm transition hover:bg-purple-800"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
