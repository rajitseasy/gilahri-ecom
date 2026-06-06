import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { nanoid } from "nanoid";

interface CartContextValue {
  sessionId: string;
  cartCount: number;
  setCartCount: (n: number) => void;
}

const CartContext = createContext<CartContextValue>({
  sessionId: "",
  cartCount: 0,
  setCartCount: () => {},
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem("gilahri_session");
    if (stored) return stored;
    const id = nanoid(16);
    localStorage.setItem("gilahri_session", id);
    return id;
  });
  const [cartCount, setCartCount] = useState(0);

  return (
    <CartContext.Provider value={{ sessionId, cartCount, setCartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
