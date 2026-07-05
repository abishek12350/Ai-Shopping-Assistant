/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  totalPrice: number;
  totalItems: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  loadCart: (items: CartItem[]) => void;
}

const calculateTotals = (items: CartItem[]) => {
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  return { totalPrice, totalItems };
};

export const useCartStore = create<CartState>((set, get) => {
  // Initialize state from localStorage
  const savedCart = localStorage.getItem('shop_cart');
  const initialItems: CartItem[] = savedCart ? JSON.parse(savedCart) : [];
  const { totalPrice, totalItems } = calculateTotals(initialItems);

  const saveCartToStorage = (items: CartItem[]) => {
    localStorage.setItem('shop_cart', JSON.stringify(items));
  };

  return {
    items: initialItems,
    totalPrice,
    totalItems,

    addItem: (product, quantity = 1) => {
      const items = [...get().items];
      const existingItemIndex = items.findIndex((item) => item.product.id === product.id);

      if (existingItemIndex > -1) {
        items[existingItemIndex] = {
          ...items[existingItemIndex],
          quantity: items[existingItemIndex].quantity + quantity,
        };
      } else {
        items.push({ product, quantity });
      }

      const totals = calculateTotals(items);
      saveCartToStorage(items);
      set({ items, ...totals });

      // Trigger optional background API sync
      const userStr = localStorage.getItem('shop_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        fetch('/api/cart/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('shop_token')}`,
          },
          body: JSON.stringify({ user_id: user.id, product_id: product.id, quantity }),
        }).catch((err) => console.warn('Failed to sync cart item with server:', err));
      }
    },

    removeItem: (productId) => {
      const items = get().items.filter((item) => item.product.id !== productId);
      const totals = calculateTotals(items);
      saveCartToStorage(items);
      set({ items, ...totals });
    },

    updateQty: (productId, quantity) => {
      if (quantity <= 0) {
        get().removeItem(productId);
        return;
      }
      const items = get().items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
      const totals = calculateTotals(items);
      saveCartToStorage(items);
      set({ items, ...totals });
    },

    clearCart: () => {
      saveCartToStorage([]);
      set({ items: [], totalPrice: 0, totalItems: 0 });
    },

    loadCart: (items) => {
      const totals = calculateTotals(items);
      saveCartToStorage(items);
      set({ items, ...totals });
    },
  };
});
