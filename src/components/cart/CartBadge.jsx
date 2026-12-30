
function CartBadge({ count = 0 }) {
  return (
    <span className="relative inline-flex items-center">
      <span className="text-lg font-medium text-gray-700">
        Cart
      </span>

      {count > 0 && (
        <span className="ml-2 rounded-full bg-purple-700 px-2 py-1 text-xs font-semibold text-white">
          {count}
        </span>
      )}
    </span>
  );
}

export default CartBadge;
