/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { ShoppingCart, Sparkles, LogOut, User, Search, Store, ClipboardList, Heart, MapPin, Menu } from 'lucide-react';

interface NavbarProps {
  onToggleChat: () => void;
  isChatOpen: boolean;
}

export default function Navbar({ onToggleChat, isChatOpen }: NavbarProps) {
  const navigate = useNavigate();
  const totalItems = useCartStore((state) => state.totalItems);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { user, isAuthenticated, logout } = useAuthStore();
  const [search, setSearch] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/products?q=${encodeURIComponent(search)}`);
    setSearch('');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-150 shadow-2xs select-none text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            A
          </div>
          <span className="font-extrabold text-base sm:text-lg tracking-tight text-gray-950">
            Apex<span className="text-indigo-600 font-semibold">Store</span>
          </span>
        </Link>

        {/* Delivery Location */}
        <div className="hidden lg:flex items-center gap-1.5 text-gray-600 hover:text-indigo-600 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
          <MapPin size={18} className="text-gray-400" />
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 leading-none">Deliver to</span>
            <span className="text-xs font-bold leading-none">India</span>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md relative">
          <div className="absolute left-0 h-full flex items-center border-r border-gray-200">
            <button type="button" className="flex items-center gap-1 px-3 text-xs text-gray-500 hover:text-gray-700">
              <span>All</span>
            </button>
          </div>
          <Search size={16} className="absolute right-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full text-xs sm:text-sm pl-16 pr-9 py-2 bg-gray-50 border border-gray-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
          />
        </form>

        {/* Navigation Links */}
        <nav className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <Link
            to="/products"
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-indigo-600 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-all"
          >
            <Store size={15} />
            <span className="hidden sm:inline">Browse</span>
          </Link>

          {isAuthenticated && (
            <Link
              to="/orders"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-indigo-600 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-all"
            >
              <ClipboardList size={15} />
              <span className="hidden sm:inline">Orders</span>
            </Link>
          )}

          {/* Wishlist Icon */}
          <Link
            to="/wishlist"
            className="relative p-2 text-gray-600 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors flex items-center justify-center"
            title="Wishlist"
          >
            <Heart size={18} />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-bold text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-50 rounded-full transition-colors flex items-center justify-center"
            title="Shopping Cart"
          >
            <ShoppingCart size={18} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white font-bold text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce shadow-xs">
                {totalItems}
              </span>
            )}
          </Link>

          {/* AI Copilot Toggle Button */}
          <button
            onClick={onToggleChat}
            className={`flex items-center gap-1.5 text-xs font-extrabold px-3 py-2 rounded-full transition-all cursor-pointer shadow-2xs hover:shadow-xs border ${
              isChatOpen
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'
            }`}
            title="Ask AI Shopping Assistant"
          >
            <Sparkles size={14} className="animate-pulse" />
            <span className="hidden md:inline">AI Copilot</span>
          </button>

          {/* Auth State */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 ml-1 border-l border-gray-100 pl-3">
              <div className="hidden lg:block text-right">
                <p className="text-xs font-bold text-gray-900 leading-none">{user?.name}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[110px]">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-700 hover:text-indigo-600 border border-gray-200 hover:border-indigo-200 bg-white px-3.5 py-1.5 rounded-full transition-all cursor-pointer ml-1 shadow-2xs"
            >
              <User size={14} />
              <span>Sign In</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Mobile Search Bar */}
      <div className="block md:hidden border-t border-gray-100 p-3 bg-gray-50">
        <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center">
          <Search size={14} className="absolute left-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full text-xs pl-8 pr-4 py-2 bg-white border border-gray-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
          />
        </form>
      </div>
    </header>
  );
}
