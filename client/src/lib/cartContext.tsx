import React, { createContext, useContext, useState } from 'react';
import { Product, PRODUCTS } from './mockData';

type CartContextType = {
  items: Product[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  isInCart: (productId: string) => boolean;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Initialize with some items for demo purposes
  const [items, setItems] = useState<Product[]>([PRODUCTS[0], PRODUCTS[1], PRODUCTS[3]]);

  const addItem = (product: Product) => {
    if (!items.find(i => i.id === product.id)) {
      setItems([...items, product]);
    }
  };

  const removeItem = (productId: string) => {
    setItems(items.filter(i => i.id !== productId));
  };

  const isInCart = (productId: string) => {
    return items.some(i => i.id === productId);
  };

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, isInCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
