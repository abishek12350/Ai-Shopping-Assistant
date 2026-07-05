/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Product } from '../types';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Sparkles, ArrowRight, Star, ShoppingCart, Check, Heart, Shield, Zap, BadgeAlert, Clock, Tag } from 'lucide-react';

interface HomeProps {
  onOpenChat: () => void;
}

export default function Home({ onOpenChat }: HomeProps) {
  const { user, isAuthenticated } = useAuthStore();
  const addItem = useCartStore((state) => state.addItem);

  const [recommended, setRecommended] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [todaysDeals, setTodaysDeals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // Load recommended products
        const userId = user ? user.id : 'user_1';
        const recList = await api.getRecommendations(userId);
        setRecommended(recList);

        // Load all products and slice trending
        const allProds = await api.getProducts();
        setTrending(allProds.filter((p) => p.rating >= 4.7).slice(0, 4));
        setTodaysDeals(allProds.filter((p) => p.originalPrice).slice(0, 4));
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  const CATEGORIES = [
    { name: 'Electronics', count: 'Electronics & Gadgets', bg: 'bg-blue-50 text-blue-700 border-blue-100', link: '/products?category=Electronics', icon: '💻' },
    { name: 'Footwear', count: 'Shoes & Sneakers', bg: 'bg-emerald-50 text-emerald-700 border-emerald-100', link: '/products?category=Footwear', icon: '👟' },
    { name: 'Apparel', count: 'Clothing & Fashion', bg: 'bg-purple-50 text-purple-700 border-purple-100', link: '/products?category=Apparel', icon: '👕' },
    { name: 'Home & Kitchen', count: 'Appliances & Decor', bg: 'bg-amber-50 text-amber-700 border-amber-100', link: '/products?category=Home%20%26%20Kitchen', icon: '🍳' }
  ];

  return (
    <div className="flex flex-col gap-12 pb-16 text-gray-800">
      {/* Hero Banner Section */}
      <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-lg border border-indigo-900/50 my-6 mx-4 md:mx-0 select-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent"></div>
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl animate-pulse"></div>

        <div className="relative z-10 max-w-2xl flex flex-col items-start gap-6">
          <div className="flex items-center gap-1.5 bg-indigo-500/25 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-bold text-indigo-300">
            <Sparkles size={12} className="animate-spin" />
            <span>AGENTIC SHOPPING COPILOT ENABLED</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-none text-white font-sans">
            Shop smarter. <br />
            <span className="text-indigo-400">Powered by Agentic AI.</span>
          </h1>

          <p className="text-xs sm:text-sm text-gray-300 max-w-lg leading-relaxed">
            Welcome to ApexStore, a modern storefront featuring an embedded real-time AI consultant. Don't just browse — chat with our Gemini Copilot to search specs, filter budgets, and compile options in real-time.
          </p>

          <div className="flex flex-wrap gap-3.5 mt-2">
            <button
              onClick={onOpenChat}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full shadow-md transition-all cursor-pointer hover:shadow-indigo-500/20 hover:shadow-lg active:scale-95"
            >
              <Sparkles size={15} />
              <span>Talk to Shopping Assistant</span>
            </button>

            <Link
              to="/products"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 px-6 py-3 rounded-full transition-all"
            >
              <span>Browse Catalog</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Today's Deals - Amazon Style */}
      {todaysDeals.length > 0 && (
        <section className="px-4 md:px-0">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <span className="bg-rose-600 text-white p-1.5 rounded-lg"><Tag size={20} /></span>
              Today's Deals
            </h2>
            <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">See all deals</Link>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-200">
            {todaysDeals.map((prod) => (
              <div key={prod.id} className="snap-start flex-none w-64 border border-gray-200 bg-white p-4 rounded-xl hover:shadow-lg transition-all flex flex-col">
                <Link to={`/product/${prod.id}`} className="block relative aspect-square bg-gray-50 rounded-lg overflow-hidden mb-3">
                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover mix-blend-multiply" />
                  <div className="absolute bottom-2 left-2 bg-rose-600 text-white text-xs font-bold px-2 py-1 rounded-sm">
                    Up to {Math.round(((prod.originalPrice! - prod.price) / prod.originalPrice!) * 100)}% off
                  </div>
                </Link>
                <Link to={`/product/${prod.id}`} className="font-bold text-sm text-gray-900 line-clamp-1 hover:text-indigo-600">{prod.name}</Link>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-rose-600 font-bold">${prod.price.toFixed(2)}</span>
                  <span className="text-xs text-gray-400 line-through">List: ${prod.originalPrice?.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="px-4 md:px-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <span>Explore Categories</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={i}
              to={cat.link}
              className={`border p-4 sm:p-5 rounded-2xl flex flex-col gap-2.5 transition-all hover:shadow-md hover:-translate-y-1 ${cat.bg}`}
            >
              <span className="text-2xl sm:text-3xl">{cat.icon}</span>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-gray-950">{cat.name}</h3>
                <p className="text-xs opacity-75">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Personalized Recommendations Tray */}
      <section className="px-4 md:px-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-600 animate-pulse" />
              <span>Recommended For You</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isAuthenticated 
                ? `Personalized based on active profile: ${user?.name}` 
                : 'Curated trending suggestions based on popular retail searches'}
            </p>
          </div>
          <Link to="/products" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            <span>See more items</span>
            <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl h-80 animate-pulse flex flex-col justify-between p-4">
                <div className="aspect-square bg-gray-200 rounded-xl mb-3"></div>
                <div className="h-4 bg-gray-200 rounded-md w-3/4 mb-1.5"></div>
                <div className="h-3 bg-gray-200 rounded-md w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded-xl w-full"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {recommended.map((prod) => (
              <div key={prod.id} className="group border border-gray-150 bg-white rounded-2xl p-3 flex flex-col h-full hover:shadow-md hover:border-indigo-150 transition-all duration-300">
                <Link to={`/product/${prod.id}`} className="relative block aspect-square bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 mb-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-2 left-2 bg-indigo-50/90 border border-indigo-150 backdrop-blur-md text-indigo-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles size={9} />
                    <span>AI MATCH</span>
                  </span>
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">{prod.category}</span>
                    <Link to={`/product/${prod.id}`} className="block hover:text-indigo-600 transition-colors mt-0.5">
                      <h3 className="font-bold text-xs sm:text-sm text-gray-900 truncate leading-snug">
                        {prod.name}
                      </h3>
                    </Link>
                    
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="flex items-center text-amber-500 text-[10px] font-bold">
                        <Star size={11} className="fill-current mr-0.5" />
                        <span>{prod.rating}</span>
                      </div>
                      <span className="text-gray-300 text-[10px]">|</span>
                      <span className="text-[10px] text-gray-400">${prod.price.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleQuickAdd(e, prod)}
                    disabled={prod.stock === 0}
                    className={`w-full text-[11px] font-bold py-2 px-3 rounded-lg mt-3 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      prod.stock === 0
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : addedIds[prod.id]
                        ? 'bg-emerald-500 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {addedIds[prod.id] ? (
                      <>
                        <Check size={12} />
                        <span>Added</span>
                      </>
                    ) : prod.stock === 0 ? (
                      <span>Sold Out</span>
                    ) : (
                      <>
                        <ShoppingCart size={11} />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature Promises Block */}
      <section className="bg-slate-50 border border-gray-150 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center select-none">
        <div className="flex flex-col items-center gap-2">
          <div className="w-11 h-11 bg-white border border-gray-150 rounded-full flex items-center justify-center text-indigo-600 shadow-2xs">
            <Shield size={18} />
          </div>
          <h4 className="font-bold text-sm text-gray-900">Premium Safety Standards</h4>
          <p className="text-xs text-gray-500 max-w-xs">All purchases are processed securely with advanced encryptions protecting your transactions.</p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="w-11 h-11 bg-white border border-gray-150 rounded-full flex items-center justify-center text-indigo-600 shadow-2xs">
            <Sparkles size={18} className="animate-spin duration-3000" />
          </div>
          <h4 className="font-bold text-sm text-gray-900">Seamless AI Navigation</h4>
          <p className="text-xs text-gray-500 max-w-xs">Need comparison lists? Ask the AI and add items right into your cart without leaving the chat.</p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="w-11 h-11 bg-white border border-gray-150 rounded-full flex items-center justify-center text-indigo-600 shadow-2xs">
            <Zap size={18} />
          </div>
          <h4 className="font-bold text-sm text-gray-900">Near-Instant Orders dispatch</h4>
          <p className="text-xs text-gray-500 max-w-xs">Our automated fulfillment pipelines ensure orders are packed and dispatched in under 24 hours.</p>
        </div>
      </section>
    </div>
  );
}
