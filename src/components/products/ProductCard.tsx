/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product } from '../../types';
import { useCartStore } from '../../store/cartStore';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Check, Sparkles, Heart } from 'lucide-react';
import { useWishlistStore } from '../../store/wishlistStore';

interface ProductCardProps {
  product: Product;
  onCompareToggle?: (product: Product) => void;
  isCompared?: boolean;
  key?: string;
}

export default function ProductCard({ product, onCompareToggle, isCompared }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);
  
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(product.id));
  const addWishlistItem = useWishlistStore((state) => state.addItem);
  const removeWishlistItem = useWishlistStore((state) => state.removeItem);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlist) {
      removeWishlistItem(product.id);
    } else {
      addWishlistItem(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="group bg-white border border-gray-150 rounded-2xl overflow-hidden hover:shadow-lg hover:border-indigo-150 transition-all duration-300 flex flex-col h-full text-gray-800">
      {/* Image Container */}
      <Link to={`/product/${product.id}`} className="relative block aspect-square bg-gray-50 overflow-hidden flex-shrink-0">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.originalPrice && (
            <span className="bg-rose-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              SAVE ${(product.originalPrice - product.price).toFixed(0)}
            </span>
          )}
          {product.rating >= 4.7 && (
            <span className="bg-indigo-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
              <Sparkles size={9} />
              <span>POPULAR</span>
            </span>
          )}
        </div>

        {/* Compare Checkbox */}
        {onCompareToggle && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCompareToggle(product);
            }}
            className={`absolute top-2.5 right-2.5 px-2 py-1 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
              isCompared
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white/80 backdrop-blur-xs text-gray-600 border-gray-200 hover:bg-white'
            }`}
          >
            {isCompared ? 'Comparing' : '+ Compare'}
          </button>
        )}

        {/* Wishlist Toggle Button */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md shadow-sm transition-all cursor-pointer ${
            onCompareToggle ? 'top-10' : ''
          } ${
            isInWishlist
              ? 'bg-rose-50 text-rose-500 hover:bg-rose-100'
              : 'bg-white/80 text-gray-400 hover:text-rose-500 hover:bg-white'
          }`}
          title={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart size={16} className={isInWishlist ? "fill-rose-500" : ""} />
        </button>
      </Link>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            {product.category}
          </span>
          <Link to={`/product/${product.id}`} className="block hover:text-indigo-600 transition-colors mt-0.5">
            <h3 className="font-semibold text-sm sm:text-base text-gray-900 group-hover:text-indigo-600 transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-gray-400 mt-0.5">by {product.brand}</p>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center text-amber-500 text-xs font-bold">
              <Star size={12} className="fill-current mr-0.5" />
              <span>{product.rating}</span>
            </div>
            <span className="text-gray-200">|</span>
            <span className="text-xs text-gray-400">{product.reviewsCount} reviews</span>
          </div>

          <p className="text-xs text-gray-500 mt-2.5 line-clamp-2">
            {product.description}
          </p>
        </div>

        <div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-bold text-lg text-gray-900">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`w-full flex items-center justify-center gap-2 text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                : added
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs hover:shadow-md'
            }`}
          >
            {added ? (
              <>
                <Check size={14} />
                <span>Added to Cart</span>
              </>
            ) : product.stock === 0 ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <ShoppingCart size={14} />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
