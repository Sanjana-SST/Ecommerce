
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("cartItems");

    try {
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add product with selected quantity
  const addToCart = (product, selectedQuantity = 1) => {
    if (!product || selectedQuantity < 1) return;

    setCartItems((previousItems) => {
      const existingProduct = previousItems.find(
        (item) => item.id === product.id
      );

      const currentQuantity = existingProduct
        ? existingProduct.quantity
        : 0;

      const availableStock = Number(product.stock);

      const newQuantity = Math.min(
        currentQuantity + selectedQuantity,
        availableStock
      );

      if (newQuantity <= 0) return previousItems;

      if (existingProduct) {
        return previousItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: newQuantity,
              }
            : item
        );
      }

      return [
        ...previousItems,
        {
          ...product,
          quantity: Math.min(selectedQuantity, availableStock),
        },
      ];
    });
  };

  // Remove product from cart
  const removeFromCart = (productId) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.id !== productId)
    );
  };

  // Update product quantity
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    setCartItems((previousItems) =>
      previousItems.map((item) => {
        if (item.id !== productId) return item;

        return {
          ...item,
          quantity: Math.min(quantity, Number(item.stock)),
        };
      })
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
