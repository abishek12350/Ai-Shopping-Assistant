/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';
import { Heart, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';

export default function Wishlist() {
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const addItem = useCartStore((state) => state.addItem);

  const handleMoveToCart = (product: any) => {
    addItem(product, 1);
    removeItem(product.id);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-6">
          <Heart size={48} className="fill-current text-gray-300" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Your wishlist is empty</h2>
        <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
          Save items you like to your wishlist. Review them anytime and easily move them to your cart.
        </p>
        <Link
          to="/products"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-8 py-3.5 rounded-full transition-all flex items-center gap-2 shadow-lg hover:shadow-indigo-500/20"
        >
          <span>Continue Shopping</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <Heart size={28} className="text-rose-500 fill-rose-500" />
            My Wishlist
          </h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} items saved</p>
        </div>
        <button
          onClick={clearWishlist}
          className="text-xs font-bold text-gray-500 hover:text-rose-600 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((product) => (
          <div key={product.id} className="bg-white border border-gray-150 rounded-2xl p-4 flex flex-col hover:shadow-md transition-shadow">
            <Link to={`/product/${product.id}`} className="aspect-square bg-gray-50 rounded-xl overflow-hidden mb-4 block">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </Link>
            
            <div className="flex-1">
              <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">{product.category}</span>
              <Link to={`/product/${product.id}`} className="block mt-1 mb-2">
                <h3 className="font-bold text-sm text-gray-900 leading-snug line-clamp-2 hover:text-indigo-600 transition-colors">
                  {product.name}
                </h3>
              </Link>
              <div className="font-bold text-lg text-gray-900 mb-4">${product.price.toFixed(2)}</div>
            </div>

            <div className="flex items-center gap-2 mt-auto">
              <button
                onClick={() => handleMoveToCart(product)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingCart size={14} />
                <span>Move to Cart</span>
              </button>
              <button
                onClick={() => removeItem(product.id)}
                className="p-2.5 text-gray-400 hover:text-rose-500 bg-gray-50 hover:bg-rose-50 rounded-xl transition-colors"
                title="Remove from Wishlist"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
