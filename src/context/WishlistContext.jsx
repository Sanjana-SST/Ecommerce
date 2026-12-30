import { createContext, useContext, useState, useEffect } from "react";
// Create Wishlist Context
const WishlistContext = createContext();

// Create Wishlist Provider
export function WishlistProvider({ children }) {

  const [wishlist, setWishlist] = useState(() => {
  try {
    const savedWishlist = localStorage.getItem("shopease-wishlist");

    return savedWishlist ? JSON.parse(savedWishlist) : [];
  } catch {
    return [];
  }
});
useEffect(() => {
  localStorage.setItem(
    "shopease-wishlist",
    JSON.stringify(wishlist)
  );
}, [wishlist]);

  // Add or remove product from wishlist
  function toggleWishlist(product) {
    setWishlist((previousWishlist) => {
      const alreadyExists = previousWishlist.some(
        (item) => item.id === product.id
      );

      if (alreadyExists) {
        return previousWishlist.filter(
          (item) => item.id !== product.id
        );
      }

      return [...previousWishlist, product];
    });
  }

  // Check whether product exists in wishlist
  function isInWishlist(productId) {
    return wishlist.some(
      (item) => item.id === productId
    );
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// Custom Hook
// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  return useContext(WishlistContext);
}
