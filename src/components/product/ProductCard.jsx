
import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";

function ProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  const discountedPrice =
    product.price - (product.price * (product.discount || 0)) / 100;

  const isSaved = isInWishlist(product.id);

  function handleAddToCart() {
    const cartProduct = {
      ...product,
      price: discountedPrice,
      originalPrice: product.price,
    };

    addToCart(cartProduct);
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-xl hover:-translate-y-1 transition duration-300">

      <div className="relative">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover rounded-lg"
          />
        </Link>

        {product.discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            {product.discount}% OFF
          </span>
        )}

        {product.featured && (
          <span className="absolute top-2 right-12 bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full">
            Featured
          </span>
        )}

        <button
          onClick={() => toggleWishlist(product)}
          aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
          title={isSaved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 bg-white rounded-full w-9 h-9 flex items-center justify-center shadow-md hover:scale-110 transition"
        >
          <span className={`text-2xl ${isSaved ? "text-red-600" : "text-gray-500"}`}>
            {isSaved ? "♥" : "♡"}
          </span>
        </button>
      </div>

      <Link to={`/products/${product.id}`}>
        <h3 className="text-lg font-bold mt-4 hover:text-purple-700">
          {product.name}
        </h3>
      </Link>

      <p className="text-sm text-gray-500 mt-1">
        Brand: {product.brand}
      </p>

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="text-purple-700 font-bold text-xl">
          ₹{discountedPrice.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}
        </span>

        {product.discount > 0 && (
          <span className="text-gray-400 line-through text-sm">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 mt-3">
        <span className="text-yellow-500 text-lg">
          {"★".repeat(Math.round(product.rating || 0))}
        </span>

        <span className="text-sm text-gray-500">
          {product.rating}/5 ({product.reviews} reviews)
        </span>
      </div>

      <p className={`text-sm font-semibold mt-3 ${
        product.stock > 0 ? "text-green-600" : "text-red-600"
      }`}>
        {product.stock > 0
          ? `${product.stock} items in stock`
          : "Out of Stock"}
      </p>

      <Link
        to={`/products/${product.id}`}
        className="block text-center border border-purple-700 text-purple-700 px-4 py-2 rounded-lg mt-4 hover:bg-purple-50 transition"
      >
        View Details
      </Link>

      <button
        onClick={handleAddToCart}
        disabled={product.stock <= 0}
        className="bg-purple-700 text-white px-4 py-2 rounded-lg mt-3 w-full hover:bg-purple-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
      </button>

    </div>
  );
}

export default ProductCard;
