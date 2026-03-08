import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import Paginate from '../components/Paginate';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { FaThLarge, FaList, FaFilter, FaTimes, FaChevronRight } from 'react-icons/fa';

const fetchProducts = async (filters) => {
  const { keyword, category, pageNumber, minPrice, maxPrice } = filters;
  const params = new URLSearchParams();
  if (keyword) params.append('keyword', keyword);
  if (category && category !== 'All') params.append('category', category);
  if (pageNumber) params.append('pageNumber', pageNumber);
  if (minPrice !== undefined) params.append('minPrice', minPrice);
  if (maxPrice !== undefined) params.append('maxPrice', maxPrice);

  const { data } = await api.get(`/products?${params.toString()}`);
  return data;
};

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get('keyword') || '';
  const categoryParam = searchParams.get('category') || 'All';
  const pageNumber = searchParams.get('pageNumber') || 1;

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortOption, setSortOption] = useState('featured');
  const [selectedPriceRanges, setSelectedPriceRanges] = useState([]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  const categories = ['All', 'Electronics', 'Fashion', 'Home', 'Sports'];

  const priceRanges = [
    { label: '$0 - $50', min: 0, max: 50 },
    { label: '$50 - $100', min: 50, max: 100 },
    { label: '$100 - $200', min: 100, max: 200 },
    { label: '$200+', min: 200, max: 0 }
  ];

  const handlePriceChange = (label) => {
    setSelectedPriceRanges(prev => {
      if (prev.includes(label)) {
        return prev.filter(l => l !== label);
      } else {
        return [...prev, label];
      }
    });
  };

  let minPrice = 0;
  let maxPrice = 0;
  if (selectedPriceRanges.length > 0) {
    const selectedRanges = priceRanges.filter(r => selectedPriceRanges.includes(r.label));
    minPrice = Math.min(...selectedRanges.map(r => r.min));
    maxPrice = Math.max(...selectedRanges.map(r => r.max));
    if (selectedRanges.some(r => r.max === 0)) maxPrice = 0;
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ['products', keyword, selectedCategory, pageNumber, minPrice, maxPrice],
    queryFn: () => fetchProducts({
      keyword,
      category: selectedCategory,
      pageNumber,
      minPrice,
      maxPrice
    }),
  });

  const products = data?.products || [];
  const pages = data?.pages || 1;
  const currPage = data?.page || 1;

  let sortedProducts = [...products];
  if (sortOption === 'low-high') {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sortOption === 'high-low') {
    sortedProducts.sort((a, b) => b.price - a.price);
  } else if (sortOption === 'newest') {
    sortedProducts.sort((a, b) => {
      const idA = a._id || '';
      const idB = b._id || '';
      return idB.localeCompare(idA);
    });
  }

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    setSearchParams({ category: cat, pageNumber: 1, keyword });
    setIsMobileFilterOpen(false);
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedPriceRanges([]);
    setSearchParams({ pageNumber: 1 });
  };

  const hasActiveFilters = selectedCategory !== 'All' || selectedPriceRanges.length > 0;

  const FilterSidebar = () => (
    <>
      {/* Categories */}
      <div className="mb-8">
        <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4">Categories</h3>
        <ul className="space-y-1">
          {categories.map((category) => (
            <li key={category}>
              <button
                onClick={() => handleCategoryClick(category)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${selectedCategory === category
                    ? 'bg-primary text-white font-semibold shadow-sm'
                    : 'text-text-secondary hover:bg-surface-alt hover:text-primary'
                  }`}
              >
                {category}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div className="mb-8">
        <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4">Price Range</h3>
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label key={range.label} className="flex items-center space-x-3 cursor-pointer group py-1">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
                checked={selectedPriceRanges.includes(range.label)}
                onChange={() => handlePriceChange(range.label)}
              />
              <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="w-full py-2 text-sm text-danger hover:bg-red-50 rounded-lg font-medium transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">
          {keyword ? `Search: "${keyword}"` : selectedCategory !== 'All' ? selectedCategory : 'All Products'}
        </span>
      </nav>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <div className="bg-white rounded-xl border border-border p-5 sticky top-28">
            <FilterSidebar />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl font-bold text-text-primary">
                {keyword ? `Results for "${keyword}"` : selectedCategory !== 'All' ? selectedCategory : 'All Products'}
              </h1>
              {!isLoading && (
                <p className="text-sm text-text-muted mt-0.5">
                  {sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {/* Mobile filter button */}
              <button
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-lg text-sm font-medium text-text-secondary hover:border-primary transition-colors"
              >
                <FaFilter className="text-xs" /> Filters
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                )}
              </button>
              {/* Sort */}
              <select
                className="bg-white border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 text-text-secondary"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="featured">Sort by: Featured</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {/* Active filters chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mb-5">
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full">
                  {selectedCategory}
                  <button onClick={() => handleCategoryClick('All')}>
                    <FaTimes className="text-[10px]" />
                  </button>
                </span>
              )}
              {selectedPriceRanges.map(label => (
                <span key={label} className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full">
                  {label}
                  <button onClick={() => handlePriceChange(label)}>
                    <FaTimes className="text-[10px]" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Loading */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-xl border border-border overflow-hidden">
                  <div className="skeleton aspect-square"></div>
                  <div className="p-4 space-y-3">
                    <div className="skeleton h-3 w-16"></div>
                    <div className="skeleton h-4 w-full"></div>
                    <div className="skeleton h-3 w-24"></div>
                    <div className="skeleton h-5 w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-danger text-lg font-medium">Error loading products</p>
              <p className="text-text-muted text-sm mt-2">Please try again later.</p>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-border">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">No products found</h3>
              <p className="text-text-muted text-sm mb-6">Try adjusting your filters or search criteria.</p>
              <button onClick={clearFilters} className="bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary-dark transition-colors btn-press">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Paginate
                pages={pages}
                page={currPage}
                keyword={keyword}
                category={selectedCategory}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileFilterOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl animate-slide-in-left">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-lg font-bold text-text-primary">Filters</h2>
              <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 hover:bg-surface-alt rounded-lg transition-colors">
                <FaTimes className="text-text-secondary" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto h-full pb-24">
              <FilterSidebar />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;
