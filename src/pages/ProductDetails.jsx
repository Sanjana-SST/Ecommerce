
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";

import Header from "../components/common/Header";
import Footer from "../components/common/Footer";

import QuantityCounter from "../components/product/QuantityCounter";
import ProductCard from "../components/product/ProductCard";

import { useCart } from "../context/CartContext";

import {
  getProductById,
  getProducts,
} from "../services/productService";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Fetch product details from FastAPI
  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError(false);
        setNotFound(false);

        setProduct(null);
        setRelatedProducts([]);
        setQuantity(1);

        const [productResponse, productsResponse] =
          await Promise.all([
            getProductById(id),
            getProducts(),
          ]);

        const selectedProduct = {
          ...productResponse.data,
          brand:
            productResponse.data.specifications?.brand || "Other",
        };

        const allProducts = productsResponse.data.map((item) => ({
          ...item,
          brand: item.specifications?.brand || "Other",
        }));

        setProduct(selectedProduct);

        const related = allProducts.filter(
          (item) =>
            item.category === selectedProduct.category &&
            item.id !== selectedProduct.id
        );

        setRelatedProducts(related);
      } catch (err) {
        console.error("Product loading error:", err);

        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(true);
        }
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  // Add selected product and quantity to cart
  function handleAddToCart() {
    if (!product || product.stock <= 0) {
      return;
    }

    const discountedPrice =
      product.price -
      (product.price * (product.discount || 0)) / 100;

    const cartProduct = {
      ...product,
      price: discountedPrice,
      originalPrice: product.price,
    };

    addToCart(cartProduct, quantity);

  }

  // Loading state
  if (loading) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-gray-50 p-8">
          <div className="grid animate-pulse grid-cols-1 gap-10 md:grid-cols-2">
            <div className="h-80 rounded-xl bg-gray-200"></div>

            <div className="space-y-5">
              <div className="h-8 w-3/4 rounded bg-gray-200"></div>
              <div className="h-6 w-1/2 rounded bg-gray-200"></div>
              <div className="h-20 rounded bg-gray-200"></div>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // Product not found
  if (notFound) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-gray-50 py-20 text-center">
          <h1 className="mb-5 text-3xl font-bold">
            Product Not Found
          </h1>

          <Link
            to="/products"
            className="text-purple-700 underline"
          >
            Back to Products
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  // API error
  if (error) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-gray-50 py-20 text-center">
          <h1 className="mb-4 text-2xl font-bold text-red-600">
            Something went wrong!
          </h1>

          <p className="mb-5 text-gray-600">
            Unable to load product details.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-purple-700 px-6 py-3 text-white"
          >
            Try Again
          </button>
        </main>

        <Footer />
      </>
    );
  }

  if (!product) return null;

  // Calculate discounted price
  const discountedPrice =
    product.price -
    (product.price * (product.discount || 0)) / 100;

  const totalPrice = discountedPrice * quantity;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50 p-6 md:p-8">
        <Link
          to="/products"
          className="font-semibold text-purple-700 hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2">

          {/* Product Image */}
          <div className="relative">
            <img
              src={product.image}
              alt={product.name}
              className="h-80 w-full rounded-xl object-cover shadow-md md:h-96"
            />

            {product.discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-red-600 px-4 py-2 font-bold text-white">
                {product.discount}% OFF
              </span>
            )}

            {product.featured && (
              <span className="absolute right-4 top-4 rounded-full bg-yellow-400 px-4 py-2 font-bold text-black">
                Featured
              </span>
            )}
          </div>

          {/* Product Information */}
          <div className="rounded-xl bg-white p-6 shadow-md md:p-8">
            <h1 className="mb-2 text-3xl font-bold">
              {product.name}
            </h1>

            <p className="mb-4 text-gray-500">
              Brand: {product.brand}
            </p>

            {/* Price */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <p className="text-3xl font-bold text-purple-700">
                ₹{discountedPrice.toFixed(2)}
              </p>

              {product.discount > 0 && (
                <>
                  <p className="text-gray-400 line-through">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>

                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-600">
                    {product.discount}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Rating */}
            <div className="mb-4 flex items-center gap-2">
              <span className="text-xl text-yellow-500">
                {"★".repeat(Math.round(product.rating || 0))}
              </span>

              <span className="text-sm text-gray-600">
                {product.rating}/5 ({product.reviews} reviews)
              </span>
            </div>

            <p className="mb-3 text-gray-600">
              Category: {product.category}
            </p>

            {/* Stock */}
            <div className="mb-5">
              <p className="text-gray-600">
                Available Stock: {product.stock}
              </p>

              <p
                className={`mt-2 font-semibold ${
                  product.stock > 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h2 className="mb-2 text-xl font-bold">
                Product Description
              </h2>

              <p className="leading-relaxed text-gray-600">
                {product.description ||
                  `Enjoy quality and performance with our ${product.name}.`}
              </p>
            </div>

            {/* Specifications */}
            {product.specifications &&
              Object.keys(product.specifications).length > 0 && (
                <div className="mb-6">
                  <h2 className="mb-3 text-xl font-bold">
                    Product Specifications
                  </h2>

                  <div className="overflow-hidden rounded-lg border">
                    {Object.entries(product.specifications).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="flex justify-between gap-4 border-b p-3 last:border-b-0"
                        >
                          <span className="font-semibold">
                            {key}
                          </span>

                          <span className="text-right text-gray-600">
                            {String(value)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Quantity */}
            <div className="mb-4">
              <h2 className="mb-2 font-bold">
                Select Quantity
              </h2>

              <QuantityCounter
                stock={product.stock}
                onQuantityChange={setQuantity}
              />

              <p className="mt-3 text-gray-500">
                Selected Quantity: {quantity}
              </p>
            </div>

            {/* Total Price */}
            <div className="mt-6 border-t pt-5">
              <p className="font-semibold text-gray-700">
                Total Price:
              </p>

              <p className="mt-2 text-3xl font-bold text-purple-700">
                ₹
                {totalPrice.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>

              {product.discount > 0 && (
                <p className="mt-2 text-sm text-green-600">
                  You save ₹
                  {(
                    (product.price - discountedPrice) * quantity
                  ).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              )}
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="mt-6 w-full rounded-lg bg-purple-700 px-8 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {product.stock <= 0
                ? "Out of Stock"
                : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16">
          <h2 className="mb-2 text-2xl font-bold">
            Related Products
          </h2>

          <p className="mb-6 text-gray-500">
            More products from {product.category}
          </p>

          {relatedProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-white py-10 text-center text-gray-500">
              No related products available.
            </p>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
