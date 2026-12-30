
function CartSummary({ subtotal, deliveryCharge }) {
  const total = subtotal + deliveryCharge;

  const formatPrice = (price) =>
    `₹${price.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
      <h2 className="mb-6 text-xl font-bold text-gray-900">
        Price Details
      </h2>

      <div className="space-y-4">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>Delivery Charge</span>
          <span>
            {deliveryCharge === 0
              ? "Free"
              : formatPrice(deliveryCharge)}
          </span>
        </div>

        <div className="border-t border-dashed border-gray-300 pt-4">
          <div className="flex justify-between text-lg font-bold text-gray-900">
            <span>Grand Total</span>
            <span className="text-purple-700">
              {formatPrice(total)}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-gray-500">
        Delivery charges are calculated according to the order.
      </p>
    </div>
  );
}

export default CartSummary;
