
function QuantityStepper({
  quantity,
  stock,
  onIncrease,
  onDecrease,
}) {
  const stockLimit = Number(stock);
  const isStockLimitReached =
    Number.isFinite(stockLimit) && quantity >= stockLimit;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= 1}
        aria-label="Decrease quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-lg font-semibold text-gray-700 transition hover:border-purple-700 hover:bg-purple-50 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>

      <span className="min-w-6 text-center font-semibold text-gray-900">
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={isStockLimitReached}
        aria-label="Increase quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-lg font-semibold text-gray-700 transition hover:border-purple-700 hover:bg-purple-50 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

export default QuantityStepper;
