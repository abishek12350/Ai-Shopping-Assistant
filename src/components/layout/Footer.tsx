/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sparkles, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Core promises */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-gray-800 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-indigo-400">
              <Truck size={20} />
            </div>
            <h4 className="text-white font-bold text-sm">Free Express Shipping</h4>
            <p className="text-xs text-gray-500 max-w-xs">Complimentary fast shipping on all orders over $100 with active tracking.</p>
          </div>

          <div className="flex flex-col items-center md:items-start gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-indigo-400">
              <ShieldCheck size={20} />
            </div>
            <h4 className="text-white font-bold text-sm">Secure Payment Gateways</h4>
            <p className="text-xs text-gray-500 max-w-xs">PCI-compliant, fully encrypted transactions. We support major card brands and digital wallets.</p>
          </div>

          <div className="flex flex-col items-center md:items-start gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-indigo-400">
              <RefreshCw size={18} />
            </div>
            <h4 className="text-white font-bold text-sm">30-Day Moneyback Return</h4>
            <p className="text-xs text-gray-500 max-w-xs">Not completely in love with your purchase? Simply return it within 30 days for an unconditional refund.</p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs select-none">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              A
            </div>
            <span className="font-bold text-white tracking-tight">
              ApexStore <span className="font-normal text-gray-500">| Premium Shopping Engine</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-mono bg-gray-950 px-3 py-1.5 rounded-md border border-gray-800 text-indigo-400">
            <Sparkles size={11} className="animate-pulse" />
            <span>AI shopping assistant is fully active</span>
          </div>

          <p className="text-gray-600">
            &copy; {new Date().getFullYear()} ApexStore Inc. All rights reserved. Built with Gemini 3.5.
          </p>
        </div>
      </div>
    </footer>
  );
}
