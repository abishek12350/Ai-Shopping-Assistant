/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Product } from '../types';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';
import { Search, Grid, List, Sparkles, X, ShoppingBag, Eye, Star } from 'lucide-react';
import { useCartStore } from '../store/cartStore';

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // States
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state initialized from URL or defaults
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [brand, setBrand] = useState('');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(Infinity);
  const [sortBy, setSortBy] = useState('relevance');

  // Compare state
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Cart quick-add state
  const addItem = useCartStore((state) => state.addItem);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  // Synchronize search term from URL
  useEffect(() => {
    const qFromUrl = searchParams.get('q');
    const catFromUrl = searchParams.get('category');
    if (qFromUrl !== null) setQuery(qFromUrl);
    if (catFromUrl !== null) setCategory(catFromUrl);
  }, [searchParams]);

  // Fetch filtered products
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.searchProducts({
          query,
          category,
          brand,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice === Infinity ? undefined : maxPrice,
          sortBy
        });
        setProducts(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch catalog items');
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchProducts();
    }, 150); // Small debounce

    return () => clearTimeout(timer);
  }, [query, category, brand, minPrice, maxPrice, sortBy]);

  const handleResetFilters = () => {
    setQuery('');
    setCategory('');
    setBrand('');
    setMinPrice(0);
    setMaxPrice(Infinity);
    setSortBy('relevance');
    setSearchParams({});
  };

  const handleToggleCompare = (product: Product) => {
    const exists = compareList.find((p) => p.id === product.id);
    if (exists) {
      setCompareList(compareList.filter((p) => p.id !== product.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare a maximum of 3 products at a time!');
        return;
      }
      setCompareList([...compareList, product]);
    }
  };

  const handleCompareAddCart = (product: Product) => {
    addItem(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  // Extract all unique specs keys across comparing products
  const getCompareSpecsKeys = () => {
    const keys = new Set<string>();
    compareList.forEach((p) => {
      if (p.specs) {
        Object.keys(p.specs).forEach((k) => keys.add(k));
      }
    });
    return Array.from(keys);
  };

  return (
    <div className="py-6 px-4 md:px-0 text-gray-800">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-150 flex-wrap gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight">Browse Products</h1>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            Showing {products.length} premium e-commerce products
          </p>
        </div>

        {/* Live Search Bar & View Toggle */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64 flex items-center">
            <Search size={14} className="absolute left-3 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchParams((prev) => {
                  if (e.target.value) prev.set('q', e.target.value);
                  else prev.delete('q');
                  return prev;
                });
              }}
              placeholder="Search items..."
              className="w-full text-xs pl-8 pr-4 py-2 bg-white border border-gray-200 focus:border-indigo-500 rounded-lg outline-none transition-all"
            />
          </div>
          
          <div className="hidden sm:flex bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:bg-gray-50'}`}
              title="Grid View"
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors border-l border-gray-200 ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:bg-gray-50'}`}
              title="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1">
          <ProductFilters
            selectedCategory={category}
            onSelectCategory={(cat) => {
              setCategory(cat);
              setSearchParams((prev) => {
                if (cat) prev.set('category', cat);
                else prev.delete('category');
                return prev;
              });
            }}
            selectedBrand={brand}
            onSelectBrand={setBrand}
            minPrice={minPrice}
            onSelectMinPrice={setMinPrice}
            maxPrice={maxPrice}
            onSelectMaxPrice={setMaxPrice}
            sortBy={sortBy}
            onSelectSortBy={setSortBy}
            onReset={handleResetFilters}
          />
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 6].map((i) => (
                <div key={i} className="bg-gray-50 border border-gray-100 rounded-2xl h-96 animate-pulse flex flex-col justify-between p-4">
                  <div className="aspect-square bg-gray-200 rounded-xl mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded-md w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded-md w-1/2 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded-md w-full mb-6"></div>
                  <div className="h-10 bg-gray-200 rounded-xl w-full"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-white border border-gray-150 rounded-2xl">
              <p className="text-red-500 font-bold mb-2">Failed to load product catalog</p>
              <p className="text-xs text-gray-500 mb-4">{error}</p>
              <button onClick={handleResetFilters} className="bg-indigo-600 text-white text-xs px-4 py-2 rounded-xl">
                Reset and Try Again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-gray-150 rounded-2xl">
              <ShoppingBag size={48} className="text-gray-300 mx-auto mb-4 animate-bounce" />
              <h3 className="font-extrabold text-base sm:text-lg text-gray-900 mb-1">No products found</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                We couldn't find any products matching your active filters. Try clearing some selections or broadening your search terms.
              </p>
              <button onClick={handleResetFilters} className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs px-6 py-2.5 rounded-full transition-all shadow-2xs">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'grid-cols-1 gap-4'}`}>
              {products.map((product) => (
                <div key={product.id} className={viewMode === 'list' ? 'h-48' : ''}>
                  <ProductCard
                    product={product}
                    onCompareToggle={handleToggleCompare}
                    isCompared={!!compareList.find((p) => p.id === product.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Compare Notification Drawer */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-5 py-4 rounded-2xl shadow-xl flex items-center justify-between gap-6 border border-gray-800 max-w-2xl w-[90%] z-35 animate-bounce-subtle select-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
              {compareList.length}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold leading-tight">Product Compare Active</p>
              <p className="text-[10px] text-gray-400">Select up to 3 items to view specifications side-by-side</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowCompareModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              Compare Now
            </button>
            <button
              onClick={() => setCompareList([])}
              className="p-2 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition-all cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Compare Modal Box */}
      {showCompareModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-600 animate-pulse" />
                <h3 className="font-extrabold text-sm sm:text-base text-gray-950">Specifications Side-by-Side Comparison</h3>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Comparison Grid Table */}
            <div className="flex-1 overflow-auto p-6 scrollbar-thin">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-150">
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-400 w-1/4">Attributes</th>
                    {compareList.map((p) => (
                      <th key={p.id} className="py-3 px-4 w-1/4">
                        <div className="flex flex-col items-center text-center gap-2">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-20 h-20 object-cover rounded-lg bg-gray-50 border border-gray-100"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-1">{p.name}</h4>
                            <p className="text-[10px] text-gray-400">by {p.brand}</p>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Price */}
                  <tr className="border-b border-gray-100 hover:bg-gray-50/50">
                    <td className="py-3 px-4 text-xs font-bold text-gray-500">Price</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-center font-bold text-sm text-gray-900">
                        ${p.price.toFixed(2)}
                      </td>
                    ))}
                  </tr>

                  {/* Rating */}
                  <tr className="border-b border-gray-100 hover:bg-gray-50/50">
                    <td className="py-3 px-4 text-xs font-bold text-gray-500">Rating</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center text-amber-500 gap-1 text-xs font-bold">
                          <Star size={11} className="fill-current" />
                          <span>{p.rating} / 5</span>
                          <span className="text-gray-300">({p.reviewsCount})</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Stock */}
                  <tr className="border-b border-gray-100 hover:bg-gray-50/50">
                    <td className="py-3 px-4 text-xs font-bold text-gray-500">Inventory</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.stock > 10 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : p.stock > 0 
                            ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {p.stock > 0 ? `${p.stock} units left` : 'Sold out'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Specs */}
                  {getCompareSpecsKeys().map((key) => (
                    <tr key={key} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="py-3 px-4 text-xs font-semibold text-gray-500">{key}</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-center text-xs text-gray-700 font-medium leading-relaxed">
                          {p.specs?.[key] || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {/* Action row */}
                  <tr>
                    <td className="py-4 px-4"></td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleCompareAddCart(p)}
                          disabled={p.stock === 0}
                          className={`text-[11px] font-bold py-2 px-3.5 rounded-lg w-full transition-all cursor-pointer ${
                            p.stock === 0
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : addedIds[p.id]
                              ? 'bg-emerald-500 text-white'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                          }`}
                        >
                          {addedIds[p.id] ? 'Added to Cart' : p.stock === 0 ? 'Sold out' : 'Add to Cart'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button
                onClick={() => setCompareList([])}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold px-4 py-2 cursor-pointer"
              >
                Clear comparison list
              </button>
              <button
                onClick={() => setShowCompareModal(false)}
                className="bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
