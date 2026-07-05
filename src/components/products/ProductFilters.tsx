/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Filter, SlidersHorizontal, RefreshCw } from 'lucide-react';

interface ProductFiltersProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
  minPrice: number;
  onSelectMinPrice: (val: number) => void;
  maxPrice: number;
  onSelectMaxPrice: (val: number) => void;
  sortBy: string;
  onSelectSortBy: (val: string) => void;
  onReset: () => void;
}

const CATEGORIES = ['All', 'Electronics', 'Footwear', 'Apparel', 'Home & Kitchen'];
const BRANDS = ['All', 'AeroSync', 'SonicWave', 'RunLight', 'OutVentures', 'TactilePro', 'HydroSip', 'BaristaCraft', 'AuraSpa', 'ViewMax', 'Heritage'];

export default function ProductFilters({
  selectedCategory,
  onSelectCategory,
  selectedBrand,
  onSelectBrand,
  minPrice,
  onSelectMinPrice,
  maxPrice,
  onSelectMaxPrice,
  sortBy,
  onSelectSortBy,
  onReset
}: ProductFiltersProps) {
  return (
    <div className="bg-white border border-gray-150 p-5 rounded-2xl flex flex-col gap-6 text-gray-800">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-indigo-600" />
          <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wide">Filters</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={11} />
          <span>Reset All</span>
        </button>
      </div>

      {/* Sorting */}
      <div>
        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Sort By</label>
        <select
          value={sortBy}
          onChange={(e) => onSelectSortBy(e.target.value)}
          className="w-full text-xs sm:text-sm p-2 bg-gray-50 border border-gray-200 focus:border-indigo-500 rounded-xl outline-none transition-colors"
        >
          <option value="relevance">Relevance</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Categories</label>
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat === 'All' ? '' : cat)}
              className={`text-left text-xs sm:text-sm px-3 py-1.5 rounded-lg transition-all w-full cursor-pointer ${
                (cat === 'All' && !selectedCategory) || selectedCategory === cat
                  ? 'bg-indigo-50 text-indigo-700 font-bold border-l-4 border-indigo-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Boundaries */}
      <div>
        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Price Range ($)</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={minPrice || ''}
            onChange={(e) => onSelectMinPrice(parseFloat(e.target.value) || 0)}
            placeholder="Min"
            className="w-full text-xs sm:text-sm p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-indigo-500"
          />
          <span className="text-gray-300">-</span>
          <input
            type="number"
            value={maxPrice === Infinity ? '' : maxPrice}
            onChange={(e) => onSelectMaxPrice(parseFloat(e.target.value) || Infinity)}
            placeholder="Max"
            className="w-full text-xs sm:text-sm p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Brand Checklist */}
      <div>
        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Brands</label>
        <div className="flex flex-wrap gap-1.5">
          {BRANDS.map((br) => (
            <button
              key={br}
              onClick={() => onSelectBrand(br === 'All' ? '' : br)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                (br === 'All' && !selectedBrand) || selectedBrand === br
                  ? 'bg-indigo-600 text-white border-indigo-600 font-medium'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              {br}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
