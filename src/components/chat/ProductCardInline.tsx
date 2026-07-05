/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product } from '../../types';
import { useCartStore } from '../../store/cartStore';
import { ShoppingBag, Check, Star, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProductCardInlineProps {
  product: Product;
  key?: string;
}

export default function ProductCardInline({ product }: ProductCardInlineProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-col sm:flex-row bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 w-full max-w-md my-2 self-start text-gray-800">
      <Link 
        to={`/product/${product.id}`} 
        className="relative block w-full sm:w-28 h-28 bg-gray-50 flex-shrink-0"
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        {product.originalPrice && (
          <span className="absolute top-1 left-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
            SALE
          </span>
        )}
      </Link>

      <div className="flex flex-col justify-between p-3 flex-1 min-w-0">
        <div>
          {product.whyRecommend && (
            <div className="flex items-center gap-1 text-[10px] font-medium text-indigo-600 bg-indigo-50/75 py-0.5 px-2 rounded-full w-max mb-1.5">
              <Info size={10} />
              <span>{product.whyRecommend}</span>
            </div>
          )}

          <Link to={`/product/${product.id}`} className="block hover:text-indigo-600 transition-colors">
            <h4 className="font-semibold text-xs text-gray-900 truncate leading-tight">
              {product.name}
            </h4>
          </Link>
          <p className="text-[11px] text-gray-500 truncate mb-1">by {product.brand}</p>

          <div className="flex items-center gap-2 mb-1.5">
            <div className="flex items-center text-amber-500 text-[11px] font-medium">
              <Star size={11} className="fill-current mr-0.5" />
              <span>{product.rating}</span>
            </div>
            <span className="text-gray-300">|</span>
            <span className="text-[11px] text-gray-400">{product.reviewsCount} reviews</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-gray-50">
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-sm text-gray-900">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-all ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : added
                ? 'bg-emerald-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {added ? (
              <>
                <Check size={12} />
                <span>Added</span>
              </>
            ) : product.stock === 0 ? (
              <span>Out of stock</span>
            ) : (
              <>
                <ShoppingBag size={12} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
