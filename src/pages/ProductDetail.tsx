/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Product } from '../types';
import { useCartStore } from '../store/cartStore';
import { Star, Shield, ArrowLeft, ShoppingBag, Check, Award, Truck, Sparkles, CheckCircle, Plus, Minus, Share2 } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState('');
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function loadDetails() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        const data = await api.getProduct(id);
        setProduct(data);
        setActiveImage(data.image);

        // Fetch related products of the same category
        const allProds = await api.getProducts();
        setRelated(allProds.filter((p) => p.category === data.category && p.id !== data.id).slice(0, 3));
      } catch (err: any) {
        setError(err.message || 'Product details not found');
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem(product, quantity);
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="py-12 px-4 md:px-0 animate-pulse text-gray-800">
        <div className="h-4 w-24 bg-gray-200 rounded-md mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-200 rounded-2xl"></div>
          <div className="flex flex-col gap-4">
            <div className="h-6 w-3/4 bg-gray-200 rounded-md"></div>
            <div className="h-4 w-1/3 bg-gray-200 rounded-md"></div>
            <div className="h-8 w-1/4 bg-gray-200 rounded-md mt-4"></div>
            <div className="h-20 w-full bg-gray-200 rounded-lg mt-4"></div>
            <div className="h-10 w-full bg-gray-200 rounded-lg mt-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-20 px-4">
        <p className="text-red-500 font-bold mb-3">{error || 'Product details could not be found'}</p>
        <Link to="/products" className="text-indigo-600 hover:underline text-xs flex items-center justify-center gap-1">
          <ArrowLeft size={12} />
          <span>Back to Product List</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 md:px-0 text-gray-800">
      {/* Back link */}
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-indigo-600 transition-colors mb-8"
      >
        <ArrowLeft size={13} />
        <span>Back to Product List</span>
      </Link>

      {/* Main product display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start mb-16">
        {/* Left: Gallery Column */}
        <div className="flex flex-col gap-4">
          <div className="aspect-square bg-gray-50 border border-gray-150 rounded-2xl overflow-hidden relative shadow-2xs">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 0 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-18 h-18 rounded-xl border overflow-hidden bg-gray-50 transition-all cursor-pointer ${
                    activeImage === img ? 'border-indigo-600 shadow-sm ring-1 ring-indigo-500/20' : 'border-gray-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info Column */}
        <div className="flex flex-col gap-6">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{product.category}</span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-tight mt-1">{product.name}</h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">by <span className="font-semibold text-gray-700">{product.brand}</span></p>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center text-amber-500 font-bold text-xs sm:text-sm">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={`${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-200'}`}
                  />
                ))}
                <span className="ml-1 text-gray-900">{product.rating}</span>
              </div>
              <span className="text-gray-300">|</span>
              <span className="text-xs text-gray-500">{product.reviewsCount} reviews from verified buyers</span>
            </div>
          </div>

          {/* Prices & Stock */}
          <div className="bg-gray-50 border border-gray-150/70 rounded-2xl p-4 flex justify-between items-center">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase leading-none">Price</p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span className="font-extrabold text-2xl text-gray-950">${product.price.toFixed(2)}</span>
                {product.originalPrice && (
                  <span className="text-sm text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
                )}
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-gray-400 font-bold uppercase leading-none">Stock Status</p>
              <div className="mt-1.5 flex items-center justify-end">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  product.stock > 10 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : product.stock > 0 
                    ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse' 
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}>
                  {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
                </span>
              </div>
            </div>
          </div>

          {/* AI highlights section */}
          <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/50 border border-indigo-150 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={15} className="text-indigo-600 animate-pulse" />
              <h3 className="font-bold text-xs sm:text-sm text-indigo-950">AI COPILOT REPORT HIGHLIGHTS</h3>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed font-sans mb-1">
              "We highly recommend this {product.category.toLowerCase()} from {product.brand}. It ranks in the top <span className="font-bold text-indigo-700">10%</span> for user satisfaction in its class. Excellent buy for customers seeking durable build quality paired with smart utility."
            </p>
          </div>

          {/* Quantity selector & Buttons */}
          {product.stock > 0 && (
            <div className="flex flex-col gap-3">
              {/* Delivery & Stock Info */}
              <div className="flex flex-col gap-2 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                  <Truck size={16} />
                  <span>Free Delivery by {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                </div>
                {product.stock > 0 && product.stock <= 5 && (
                  <div className="text-xs font-bold text-rose-500">Only {product.stock} left in stock - order soon!</div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl h-12 p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-bold text-sm select-none">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className={`flex-1 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold py-3.5 rounded-xl transition-all cursor-pointer ${
                      product.stock === 0
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                        : added
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                    }`}
                  >
                    {added ? (
                      <>
                        <Check size={16} />
                        <span>Added to Cart</span>
                      </>
                    ) : product.stock === 0 ? (
                      <span>Out of Stock</span>
                    ) : (
                      <>
                        <ShoppingBag size={16} />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleBuyNow}
                    disabled={product.stock === 0}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm py-3.5 rounded-xl shadow-xs hover:shadow-md transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    Buy Now
                  </button>
                  <button className="h-12 w-12 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 transition-colors" title="Share">
                    <Share2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Technical Specifications */}
          <div className="border-t border-gray-150 pt-6">
            <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-wider mb-3">Technical Specifications</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 max-w-lg">
              {product.specs && Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-gray-100/70 py-1.5 text-xs">
                  <span className="text-gray-400 font-semibold">{k}</span>
                  <span className="text-gray-800 font-bold text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {related.length > 0 && (
        <div className="mb-16">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Frequently Bought Together</h2>
          <div className="flex flex-col md:flex-row items-center gap-6 p-6 border border-gray-150 rounded-2xl bg-white shadow-xs">
            <div className="flex items-center gap-4 flex-wrap flex-1">
              <div className="w-24 h-24 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                 <img src={product.image} className="w-full h-full object-cover" />
              </div>
              <Plus size={20} className="text-gray-300" />
              {related.slice(0, 2).map((r, i) => (
                <React.Fragment key={r.id}>
                  <Link to={`/product/${r.id}`} className="w-24 h-24 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0 hover:border-indigo-500 transition-colors">
                     <img src={r.image} className="w-full h-full object-cover mix-blend-multiply" />
                  </Link>
                  {i === 0 && related.length > 1 && <Plus size={20} className="text-gray-300" />}
                </React.Fragment>
              ))}
            </div>
            <div className="flex flex-col items-start md:items-end w-full md:w-auto">
               <div className="text-sm text-gray-500 mb-1">Total price:</div>
               <div className="text-xl font-bold text-gray-900 mb-3">${(product.price + related.slice(0,2).reduce((sum, r) => sum + r.price, 0)).toFixed(2)}</div>
               <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-6 py-2.5 rounded-full transition-colors whitespace-nowrap cursor-pointer">
                  Add all to Cart
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Reviews Simulation */}
      <div className="mb-16">
        <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Customer Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="col-span-1">
              <div className="flex items-baseline gap-2 mb-2">
                 <span className="text-4xl font-black text-gray-900">{product.rating.toFixed(1)}</span>
                 <span className="text-lg text-gray-400">out of 5</span>
              </div>
              <div className="flex text-amber-500 mb-2">
                {[...Array(5)].map((_, i) => <Star key={i} size={18} className={i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-200'} />)}
              </div>
              <p className="text-sm text-gray-500">{product.reviewsCount} global ratings</p>
           </div>
           <div className="col-span-1 md:col-span-2 flex flex-col gap-6">
              {[
                { name: "Sarah Jenkins", rating: 5, date: "October 12, 2025", text: "Absolutely fantastic product. Exceeded my expectations in every way. The quality is top-notch and it arrived perfectly packaged." },
                { name: "Mike R.", rating: 4, date: "September 28, 2025", text: "Really good value for the price. Works exactly as described. Only taking off one star because the shipping took an extra day." }
              ].map((rev, i) => (
                <div key={i} className="pb-6 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">{rev.name.charAt(0)}</div>
                    <span className="font-bold text-sm text-gray-900">{rev.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex text-amber-500">{[...Array(5)].map((_, idx) => <Star key={idx} size={12} className={idx < rev.rating ? 'fill-current' : 'text-gray-200'} />)}</div>
                    <span className="text-xs text-gray-400">Reviewed on {rev.date}</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{rev.text}</p>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Related Products Carousel */}
      {related.length > 0 && (
        <section className="border-t border-gray-150 pt-10">
          <h2 className="text-lg font-extrabold text-gray-900 mb-6">Similar items you may like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((prod) => (
              <div key={prod.id} className="group border border-gray-150 bg-white rounded-2xl p-3 flex flex-col h-full hover:shadow-md transition-all duration-300">
                <Link to={`/product/${prod.id}`} className="block aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">{prod.category}</span>
                    <Link to={`/product/${prod.id}`} className="block font-bold text-xs sm:text-sm text-gray-900 hover:text-indigo-600 mt-0.5">
                      {prod.name}
                    </Link>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-black text-xs sm:text-sm text-gray-950">${prod.price.toFixed(2)}</span>
                    <span className="text-[11px] text-amber-500 font-bold flex items-center gap-0.5">
                      <Star size={11} className="fill-current" />
                      <span>{prod.rating}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
