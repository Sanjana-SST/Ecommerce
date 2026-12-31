
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";

import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import ProductCard from "../components/product/ProductCard";

import {
  getProducts,
  getCategories,
} from "../services/productService";

// Check product activation status
const isActiveProduct = (product) => {
  return (
    product.status === true ||
    product.status === 1 ||
    String(product.status).toLowerCase() === "active"
  );
};

function Products() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [brand, setBrand] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const productsPerPage = 4;

  // Update category when URL changes
  useEffect(() => {
    setCategory(searchParams.get("category") || "All");
    setCurrentPage(1);
  }, [searchParams]);

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await getCategories();
        setCategories(
          response.data.map((item) => item.name)
        );
      } catch (err) {
        console.error("Unable to load categories:", err);
      }
    }

    loadCategories();
  }, []);

  // Fetch active products from backend
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const sortValue =
        sort === "low"
          ? "price_low"
          : sort === "high"
          ? "price_high"
          : undefined;

      const response = await getProducts({
        search: search.trim() || undefined,
        sort: sortValue,
      });

      const data = response.data;

      const updatedProducts = (
        Array.isArray(data) ? data : data.products || []
      )
        .filter(isActiveProduct)
        .map((product) => ({
          ...product,
          brand: product.specifications?.brand || "Other",
        }));

      setProducts(updatedProducts);
      setAllProducts(updatedProducts);

    } catch (err) {
      console.error("Unable to load products:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  // Load products and refresh after admin updates
  useEffect(() => {
    loadProducts();

    window.addEventListener("productsUpdated", loadProducts);

    return () => {
      window.removeEventListener(
        "productsUpdated",
        loadProducts
      );
    };
  }, [loadProducts]);

  // Get unique brands
  const brands = [
    "All",
    ...new Set(allProducts.map((product) => product.brand)),
  ];

  // Apply category and brand filters
  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      category === "All" ||
      product.category?.trim().toLowerCase() ===
        category.trim().toLowerCase();

    const brandMatch =
      brand === "All" || product.brand === brand;

    return categoryMatch && brandMatch;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Clear filters
  function clearFilters() {
    setSearch("");
    setSort("default");
    setCategory("All");
    setBrand("All");
    setCurrentPage(1);
  }

  const hasActiveFilters =
    search !== "" ||
    sort !== "default" ||
    category !== "All" ||
    brand !== "All";

  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-50 p-6 md:p-8">

        <h1 className="mb-6 text-3xl font-bold">
          All Products
        </h1>

        {/* Category Filter */}
        <div className="mb-6">
          <h2 className="mb-3 font-semibold">
            Filter by Category
          </h2>

          <div className="flex flex-wrap gap-3">
            {["All", ...categories].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setCategory(item);
                  setCurrentPage(1);
                }}
                className={`rounded-lg border px-5 py-2 transition ${
                  category === item
                    ? "bg-purple-700 text-white"
                    : "bg-white text-gray-700 hover:bg-purple-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <label className="mb-2 block font-semibold">
            Search Products
          </label>

          <input
            type="search"
            placeholder="Search by product name or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border-2 border-purple-300 bg-white p-4 text-gray-900 shadow-sm focus:border-purple-600 focus:outline-none"
          />
        </div>

        {/* Brand and Sorting */}
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">

          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border bg-white p-3"
          >
            {brands.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Brands" : item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border bg-white p-3"
          >
            <option value="default">Default Sorting</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>

        </div>

        {/* Clear Filters */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Clear Filters
          </button>
        </div>

        {/* Product Count */}
        <p className="mb-4 text-gray-600">
          Showing {loading || error ? 0 : currentProducts.length} of{" "}
          {loading || error ? 0 : filteredProducts.length} products
        </p>

        {/* Error State */}
        {error ? (
          <div className="rounded-xl bg-white py-16 text-center shadow">
            <h2 className="text-2xl font-bold text-red-600">
              Something went wrong!
            </h2>

            <p className="mt-3 text-gray-500">
              Unable to load products. Please try again.
            </p>

            <button
              onClick={loadProducts}
              className="mt-5 rounded-lg bg-purple-700 px-6 py-3 text-white hover:bg-purple-800"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl bg-white p-4 shadow"
              >
                <div className="mb-4 h-48 rounded-lg bg-gray-200"></div>
                <div className="mb-3 h-5 rounded bg-gray-200"></div>
                <div className="mb-3 h-4 w-2/3 rounded bg-gray-200"></div>
                <div className="h-8 w-1/2 rounded bg-gray-200"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Product Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {currentProducts.length > 0 ? (
                currentProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))
              ) : (
                <div className="col-span-full py-10 text-center">
                  <h2 className="text-xl font-semibold text-gray-700">
                    No products found!
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={clearFilters}
                    className="mt-4 rounded-lg bg-purple-700 px-5 py-2 text-white"
                  >
                    Show All Products
                  </button>
                </div>
              )}

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4">

                <button
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg bg-purple-700 px-5 py-2 text-white disabled:bg-gray-300"
                >
                  Previous
                </button>

                <span className="font-semibold">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg bg-purple-700 px-5 py-2 text-white disabled:bg-gray-300"
                >
                  Next
                </button>

              </div>
            )}

          </>
        )}

      </main>

      <Footer />
    </>
  );
}

export default Products;
