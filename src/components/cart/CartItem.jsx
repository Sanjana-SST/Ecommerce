
import QuantityStepper from "./QuantityStepper";

function CartItem({
  product,
  onIncrease,
  onDecrease,
  onRemove,
}) {
  const itemTotal = product.price * product.quantity;

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="flex flex-col gap-4 border-b border-gray-100 py-5 sm:flex-row sm:items-center">

      <img
        src={product.image}
        alt={product.name}
        className="h-24 w-24 rounded-lg bg-gray-100 object-cover"
      />

      <div className="flex-1">
        <h3 className="text-lg font-bold text-gray-900 transition hover:text-purple-700">
          {product.name}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {product.category}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-xl font-bold text-purple-700">
            {formatPrice(product.price)}
          </p>

          {product.originalPrice > product.price && (
            <p className="text-sm text-gray-400 line-through">
              {formatPrice(product.originalPrice)}
            </p>
          )}
        </div>
      </div>

      <QuantityStepper
        quantity={product.quantity}
        stock={product.stock}
        onIncrease={onIncrease}
        onDecrease={onDecrease}
      />

      <div className="text-right">
        <p className="font-bold text-gray-900">
          {formatPrice(itemTotal)}
        </p>

        <button
          type="button"
          onClick={onRemove}
          className="mt-2 text-sm font-medium text-red-600 transition hover:text-red-700 hover:underline"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
