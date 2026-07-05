/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Order } from '../types';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, ArrowRight, Package, Calendar, DollarSign, CheckCircle2, RotateCcw } from 'lucide-react';

export default function Orders() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const addItem = useCartStore((state) => state.addItem);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=orders');
      return;
    }

    async function loadOrders() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getOrders(user!.id);
        // Sort descending by order date or order id
        setOrders(data.sort((a, b) => b.id.localeCompare(a.id)));
      } catch (err: any) {
        setError(err.message || 'Failed to pull order logs');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user, isAuthenticated]);

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      addItem(item.product, item.quantity);
    });
    alert('All items from this order have been appended to your active shopping cart!');
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="py-12 animate-pulse text-gray-800">
        <div className="h-6 w-32 bg-gray-200 rounded-md mb-8"></div>
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl h-44 w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 px-4">
        <p className="text-rose-500 font-bold mb-3">{error}</p>
        <button onClick={() => window.location.reload()} className="bg-indigo-600 text-white text-xs px-4 py-2 rounded-xl">
          Retry Fetching Logs
        </button>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 md:px-0 text-gray-800">
      <h1 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight mb-8">Your Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-150 rounded-2xl">
          <ClipboardList size={44} className="text-gray-300 mx-auto mb-3 animate-bounce" />
          <h3 className="font-extrabold text-base sm:text-lg text-gray-900 mb-1">No Orders Logged Yet</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
            You haven't placed any retail purchases under your account yet. Browse our active categories to order premium gadgets or apparel!
          </p>
          <Link
            to="/products"
            className="bg-indigo-600 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-xs"
          >
            Start Browsing Catalog
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-gray-150 rounded-2xl overflow-hidden bg-white hover:shadow-xs transition-all"
            >
              {/* Header block */}
              <div className="bg-gray-50 border-b border-gray-150 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6 text-xs sm:text-sm">
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase leading-none">Order ID</p>
                    <p className="font-mono font-bold text-gray-900 mt-1">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase leading-none">Placed On</p>
                    <p className="font-semibold text-gray-700 mt-1 flex items-center gap-1">
                      <Calendar size={12} />
                      <span>{order.date}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase leading-none">Total Receipt</p>
                    <p className="font-bold text-indigo-600 mt-1 flex items-center gap-0.5">
                      <DollarSign size={12} />
                      <span>${order.total.toFixed(2)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                    order.status === 'Delivered'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                  }`}>
                    {order.status === 'Delivered' ? 'Delivered' : 'In transit'}
                  </span>
                  
                  <button
                    onClick={() => handleReorder(order)}
                    className="flex items-center gap-1 text-xs font-bold border border-gray-200 hover:border-indigo-200 bg-white px-3 py-1.5 rounded-lg text-gray-700 hover:text-indigo-600 cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>Reorder</span>
                  </button>
                </div>
              </div>

              {/* Items listing block */}
              <div className="p-4 flex flex-col gap-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3.5 justify-between py-1 border-b border-gray-50 last:border-none">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={item.product.image}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover bg-gray-50 border border-gray-100 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 truncate leading-snug">{item.product.name}</h4>
                        <p className="text-[10px] text-gray-400">Qty: {item.quantity} x ${item.product.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-xs sm:text-sm text-gray-950">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer block (tracking info if exists) */}
              {order.trackingId && (
                <div className="bg-gray-50/50 border-t border-gray-100 p-3 px-4 flex items-center justify-between text-[11px] text-gray-500 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Package size={12} className="text-gray-400" />
                    <span>CARRIER LOGISTICS: FedEx Express</span>
                  </span>
                  <span>TRACKING CODE: <span className="text-gray-700 font-bold">{order.trackingId}</span></span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
