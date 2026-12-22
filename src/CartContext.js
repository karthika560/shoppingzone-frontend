
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";
const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cartItems")) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(
      "cartItems",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);
  const addToCart = (product) => {
    setCartItems((previous) => {
      const existing = previous.find(
        (item) => item._id === product._id
      );
      if (existing) {
        if (existing.quantity >= Number(product.stock)) {
          alert("Maximum available stock reached.");
          return previous;
        }
        return previous.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      if (Number(product.stock) <= 0) {
        alert("Product is out of stock.");
        return previous;
      }
      return [
        ...previous,
        {
          ...product,
          quantity: 1
        }
      ];
    });
  };
  const increaseQuantity = (id) => {
    setCartItems((previous) =>
      previous.map((item) => {
        if (item._id === id) {
          if (item.quantity >= Number(item.stock)) {
            alert("Maximum available stock reached.");
            return item;
          }
   return {
            ...item,
            quantity: item.quantity + 1
          };
        }
        return item;
      })
    );
  };
  const decreaseQuantity = (id) => {
    setCartItems((previous) =>
      previous.map((item) => {
        if (item._id === id) {
          return {
            ...item,
            quantity: Math.max(1, item.quantity - 1)
          };

        }
        return item;
      })
    );

  };
  const removeFromCart = (id) => {

    setCartItems((previous) =>
      previous.filter((item) => item._id !== id)
    );

  };
  const clearCart = () => {
    setCartItems([]);
  };

  const totalProducts = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const subtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.disCounted || item.price || 0) *
      item.quantity,
    0
  );
  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        totalProducts,
        subtotal
      }} >
      {children}
    </CartContext.Provider>
  );
};
export const useCart = () => {
  return useContext(CartContext);
};
