/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ChatPanel from './components/chat/ChatPanel';

// Pages
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Orders from './pages/Orders';
import Login from './pages/Login';

import { Sparkles, MessageSquare } from 'lucide-react';

export default function App() {
  // AI Chat Panel state: open by default on desktop for instant visual preview
  const [isChatOpen, setIsChatOpen] = useState(true);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-gray-50/50 font-sans selection:bg-indigo-600/10 selection:text-indigo-600 text-gray-800">
        
        {/* Navigation Bar */}
        <Navbar onToggleChat={toggleChat} isChatOpen={isChatOpen} />

        {/* Content Wrapper */}
        <div className="flex-1 flex relative w-full overflow-hidden">
          
          {/* Main Storefront Area */}
          <main className={`flex-1 transition-all duration-300 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full ${
            isChatOpen ? 'lg:mr-[400px]' : ''
          }`}>
            <Routes>
              <Route path="/" element={<Home onOpenChat={() => setIsChatOpen(true)} />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/login" element={<Login />} />
              <Route path="*" element={
                <div className="text-center py-20 px-4">
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Page Not Found</h2>
                  <p className="text-xs text-gray-500 mb-4">The e-commerce route you are looking for does not exist.</p>
                  <Link to="/" className="text-indigo-600 font-bold hover:underline">Back to Home</Link>
                </div>
              } />
            </Routes>
          </main>

          {/* Embedded Side Panel Chat Drawer */}
          <div className={`fixed right-0 top-16 bottom-0 z-30 transition-transform duration-300 w-full sm:w-[400px] border-l border-gray-150 transform ${
            isChatOpen ? 'translate-x-0' : 'translate-x-full'
          }`}>
            <ChatPanel onClose={() => setIsChatOpen(false)} />
          </div>
        </div>

        {/* Floating Copilot launcher button (renders when panel is collapsed) */}
        {!isChatOpen && (
          <button
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 z-40 bg-indigo-600 hover:bg-indigo-700 text-white p-3.5 rounded-full shadow-lg hover:shadow-indigo-500/20 hover:shadow-xl transition-all flex items-center justify-center cursor-pointer active:scale-95 animate-bounce-subtle group border border-indigo-500"
            title="Ask AI Shopping Copilot"
          >
            <div className="relative">
              <Sparkles size={18} className="animate-pulse group-hover:scale-110 transition-transform" />
            </div>
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 font-bold text-xs whitespace-nowrap">
              Ask Copilot
            </span>
          </button>
        )}

        {/* Footer */}
        <div className={`transition-all duration-300 ${isChatOpen ? 'lg:pr-[400px]' : ''}`}>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  );
}
