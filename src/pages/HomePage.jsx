
import { Link } from "react-router-dom";

import products from "../data/products";
import ProductCard from "../components/product/ProductCard";

function Home() {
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
        <section className="p-8">
          <h2 className="mb-6 text-2xl font-bold">
            Featured Categories
          </h2>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {["Electronics", "Fashion", "Home", "Accessories"].map(
              (category) => (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="cursor-pointer rounded-lg bg-gray-100 p-8 text-center hover:shadow-lg"
                >
                  <h3 className="font-semibold">{category}</h3>
                </Link>
              )
            )}
          </div>
        </section>

        {/* Featured Products */}
        <section className="bg-gray-50 p-8">
          <h2 className="mb-6 text-2xl font-bold">
            Featured Products
          </h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        </section>
      </main>
  );
}

export default Home;
