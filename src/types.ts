/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  images: string[];
  category: string;
  brand: string;
  stock: number;
  specs: Record<string, string>;
  tags: string[];
  features?: string[];
  whyRecommend?: string; // Appears when recommended by the agent
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  paymentMethod: string;
  trackingId?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  products?: Product[];       // Products recommended inline inside this message
  thinking?: string;         // Agent's thinking process / tool calls
  isThinking?: boolean;      // Whether currently thinking
  quickReplies?: string[];   // Dynamic context-aware recommendation chips
}
