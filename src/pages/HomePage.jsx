
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { getProducts } from "../services/productService";

// Check whether product is active
const isActiveProduct = (product) => {
  return (
    product.status === true ||
    product.status === 1 ||
    String(product.status).toLowerCase() === "active"
  );
};

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getProducts();
        const data = response.data;

        setProducts(
          Array.isArray(data) ? data : data.products || []
        );
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    // Refresh products after admin updates them
    window.addEventListener("productsUpdated", fetchProducts);

    return () => {
      window.removeEventListener(
        "productsUpdated",
        fetchProducts
      );
    };
  }, []);

  // Featured Categories Data
  const categories = [
    {
      name: "Electronics",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
      bg: "bg-purple-100",
      button: "bg-purple-600",
    },
    {
      name: "Fashion",
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
      bg: "bg-pink-100",
      button: "bg-pink-500",
    },
    {
      name: "Home",
      image:
        "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400",
      bg: "bg-blue-100",
      button: "bg-blue-600",
    },
    {
      name: "Accessories",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      bg: "bg-green-100",
      button: "bg-green-600",
    },
  ];

  const categoryNames = [
    "Electronics",
    "Fashion",
    "Home",
    "Accessories",
  ];

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-purple-700 px-8 py-20 text-center text-white">
        <h1 className="mb-4 text-4xl font-bold">
          Welcome to ShopEase
        </h1>

        <p className="mb-6 text-lg">
          Discover amazing products at the best prices.
        </p>

        <Link
          to="/products"
          className="inline-block rounded-lg bg-white px-8 py-3 font-semibold text-purple-700 hover:bg-gray-100"
        >
          Shop Now
        </Link>
      </section>

      {/* Featured Categories */}
      <section className="px-8 py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="border-l-4 border-purple-600 pl-3 text-3xl font-bold text-gray-900">
              Featured{" "}
              <span className="text-purple-600">
                Categories
              </span>
            </h2>

            <p className="mt-2 pl-4 text-gray-500">
              Explore our top categories
            </p>
          </div>

          <Link
            to="/products"
            className="rounded-full border border-purple-600 px-5 py-2 font-semibold text-purple-600 transition hover:bg-purple-600 hover:text-white"
          >
            View All →
          </Link>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="group rounded-3xl border border-purple-100 bg-white p-4 text-center shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div
                className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full sm:h-36 sm:w-36 ${category.bg}`}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-20 w-20 rounded-full object-cover transition duration-300 group-hover:scale-110 sm:h-28 sm:w-28"
                />
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                {category.name}
              </h3>

              <div
                className={`mx-auto mt-3 flex h-10 w-10 items-center justify-center rounded-full text-xl text-white transition group-hover:scale-110 ${category.button}`}
              >
                →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Products By Category */}
      <section className="bg-gray-50 px-8 py-12">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-gray-900">
            Shop By Category
          </h2>

          <p className="mt-2 text-gray-500">
            Explore products from your favourite categories.
          </p>
        </div>

        {categoryNames.map((category) => {
          // Show only active products from selected category
          const categoryProducts = products.filter(
            (product) =>
              product.category?.trim().toLowerCase() ===
                category.toLowerCase() &&
              isActiveProduct(product)
          );

          return (
            <div key={category} className="mb-12">
              {/* Category Heading */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="border-l-4 border-purple-600 pl-3 text-2xl font-bold text-gray-800">
                  {category}
                </h3>

                <Link
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="font-semibold text-purple-700 hover:underline"
                >
                  View All →
                </Link>
              </div>

              {/* Category Products */}
              {loading ? (
                <p className="rounded-lg bg-white p-6 text-gray-500">
                  Loading products...
                </p>
              ) : categoryProducts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {categoryProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-white p-6 text-gray-500">
                  No active products available in this category.
                </p>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}

export default Home;
