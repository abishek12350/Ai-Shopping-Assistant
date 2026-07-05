/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { api } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Star, CreditCard, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Cart() {
  const navigate = useNavigate();
  const { items, totalPrice, updateQty, removeItem, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  // Coupon states
  const [coupon, setCoupon] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Checkout states
  const [checkingOut, setCheckingOut] = useState(false);
  const [successOrder, setSuccessOrder] = useState<any>(null);

  const applyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    if (coupon.trim().toUpperCase() === 'GEMINI20') {
      const discount = totalPrice * 0.2;
      setAppliedDiscount(discount);
      setCouponSuccess('20% discount coupon applied successfully!');
    } else if (coupon.trim().toUpperCase() === 'WELCOME10') {
      setAppliedDiscount(10);
      setCouponSuccess('$10 flat discount applied successfully!');
    } else {
      setCouponError('Invalid coupon code. Try using: GEMINI20');
      setAppliedDiscount(0);
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to place an order!');
      navigate('/login?redirect=cart');
      return;
    }

    try {
      setCheckingOut(true);
      const userId = user?.id || 'guest_user';
      const finalPrice = totalPrice - appliedDiscount;
      const orderRes = await api.placeOrder(userId, items, finalPrice, 'Credit Card (•••• 9012)');

      if (orderRes.success) {
        setSuccessOrder(orderRes.order);
        clearCart(); // Clear active cart on success
      }
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Checkout failed, please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  if (successOrder) {
    return (
      <div className="py-12 px-4 max-w-xl mx-auto text-center text-gray-800 animate-in fade-in zoom-in-95 duration-300">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-200 shadow-sm animate-bounce">
          <CheckCircle2 size={32} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-tight">Order Placed Successfully!</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-2 max-w-md mx-auto">
          Thank you for shopping at ApexStore. Your order <span className="font-bold text-gray-800">{successOrder.id}</span> is being processed and will be dispatched soon.
        </p>

        {/* Order Details Panel */}
        <div className="bg-slate-50 border border-gray-150 rounded-2xl p-5 text-left my-8 flex flex-col gap-3">
          <div className="flex justify-between border-b border-gray-100 pb-2 text-xs">
            <span className="text-gray-400 font-bold">Order ID</span>
            <span className="font-mono font-bold text-gray-900">{successOrder.id}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2 text-xs">
            <span className="text-gray-400 font-bold">Fulfillment Status</span>
            <span className="bg-amber-100 border border-amber-200 text-amber-800 font-extrabold px-2 py-0.5 rounded-full text-[10px]">
              {successOrder.status}
            </span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2 text-xs">
            <span className="text-gray-400 font-bold">Tracking Code</span>
            <span className="font-mono font-semibold text-gray-600">{successOrder.trackingId || 'Pending'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-400 font-bold font-sans">Payment Mode</span>
            <span className="font-bold text-gray-900">{successOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200/80 pt-3 text-sm font-black text-gray-950">
            <span>Total Paid</span>
            <span>${successOrder.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/orders"
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition-colors cursor-pointer"
          >
            Check Order History
          </Link>
          <Link
            to="/products"
            className="flex-1 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs sm:text-sm py-3 rounded-xl transition-all cursor-pointer"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20 px-4 text-gray-800">
        <ShoppingBag size={48} className="text-gray-300 mx-auto mb-4 animate-bounce" />
        <h2 className="font-extrabold text-base sm:text-lg text-gray-900">Your Cart is Currently Empty</h2>
        <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-6">
          Looks like you haven't added any products to your cart yet. Talk to our AI Shopping Copilot, or browse our active catalog to find what fits your needs!
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/products"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-full shadow-xs cursor-pointer hover:shadow-indigo-500/10 transition-all"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const finalTotal = totalPrice - appliedDiscount;

  return (
    <div className="py-8 px-4 md:px-0 text-gray-800">
      <h1 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight mb-8">Your Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-gray-150 rounded-2xl p-4 bg-white hover:shadow-xs transition-all gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link to={`/product/${item.product.id}`} className="block w-20 h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <div className="min-w-0">
                  <Link to={`/product/${item.product.id}`} className="block font-bold text-sm sm:text-base text-gray-950 truncate hover:text-indigo-600">
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-gray-400 mt-0.5">by {item.product.brand}</p>
                  <p className="text-xs font-bold text-indigo-600 mt-1">${item.product.price.toFixed(2)}</p>
                </div>
              </div>

              {/* Quantity Controls & Delete */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:justify-end">
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <button
                    onClick={() => updateQty(item.product.id, item.quantity - 1)}
                    className="p-1.5 hover:bg-gray-50 text-gray-500 font-bold cursor-pointer w-8"
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-semibold select-none w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.product.id, item.quantity + 1)}
                    className="p-1.5 hover:bg-gray-50 text-gray-500 font-bold cursor-pointer w-8"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-extrabold text-sm sm:text-base text-gray-950 w-20 text-right">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Cart Summary Column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Coupon Code Panel */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 flex flex-col gap-3">
            <h3 className="font-bold text-xs text-gray-400 uppercase tracking-wide">Promo Code</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Try: GEMINI20"
                className="flex-1 text-xs sm:text-sm pl-3 pr-2 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-indigo-500 font-medium"
              />
              <button
                onClick={applyCoupon}
                className="bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-[11px] font-medium text-rose-500 leading-none">{couponError}</p>}
            {couponSuccess && <p className="text-[11px] font-medium text-emerald-600 leading-none">{couponSuccess}</p>}
          </div>

          {/* Pricing Summary */}
          <div className="bg-white border border-gray-150 rounded-2xl p-6 flex flex-col gap-4 shadow-2xs">
            <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
              Order Summary
            </h3>

            <div className="flex flex-col gap-2 border-b border-gray-100 pb-4">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Subtotal ({items.length} items)</span>
                <span className="font-bold text-gray-800">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Shipping Fees</span>
                <span className="font-bold text-emerald-600">FREE</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-xs text-emerald-600">
                  <span>Coupon Discount</span>
                  <span className="font-bold">-${appliedDiscount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-baseline pt-1">
              <span className="font-bold text-sm text-gray-900">Total Price</span>
              <span className="font-black text-2xl text-indigo-600">${finalTotal.toFixed(2)}</span>
            </div>

            {/* Guarantees */}
            <div className="flex flex-col gap-2 bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 my-2 text-[10px] text-indigo-800">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-indigo-600" />
                <span className="font-bold uppercase tracking-wide">Apex Safe Payments</span>
              </div>
              <p className="leading-relaxed">Orders are protected by robust credit-card encryptions. Free express delivery dispatch within 24 hours.</p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm py-3.5 rounded-xl transition-all cursor-pointer shadow-xs hover:shadow-md disabled:opacity-60"
            >
              <span>{checkingOut ? 'Placing Order...' : 'Submit Checkout Order'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
