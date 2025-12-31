import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import Paginate from '../components/Paginate';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';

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

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  const categories = ['All', 'Electronics', 'Fashion', 'Home', 'Sports'];

  const priceRanges = [
    { label: '$0 - $50', min: 0, max: 50 },
    { label: '$50 - $100', min: 50, max: 100 },
    { label: '$100 - $200', min: 100, max: 200 },
    { label: '$200+', min: 200, max: 0 } // Using 0 for infinity in backend logic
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

  // Determine min/max price from selected ranges
  let minPrice = 0;
  let maxPrice = 0;
  if (selectedPriceRanges.length > 0) {
    const selectedRanges = priceRanges.filter(r => selectedPriceRanges.includes(r.label));
    minPrice = Math.min(...selectedRanges.map(r => r.min));
    maxPrice = Math.max(...selectedRanges.map(r => r.max));
    if (selectedRanges.some(r => r.max === 0)) maxPrice = 0; // Handled as Infinity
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

  // Client-side sorting on the paginated results for now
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

  if (isLoading) return <div className="text-center py-12">Loading products...</div>;
  if (error) return <div className="text-center py-12 text-red-500">Error loading products</div>;

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    setSearchParams({ category: cat, pageNumber: 1, keyword });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full md:w-1/4">
          <div className="bg-white p-6 shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Categories</h3>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category}>
                  <button
                    onClick={() => handleCategoryClick(category)}
                    className={`w-full text-left px-4 py-2 rounded transition ${selectedCategory === category ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>

            <h3 className="text-xl font-bold text-gray-800 mt-8 mb-4">Price Range</h3>
            <div className="space-y-2">
              {priceRanges.map((range) => (
                <label key={range.label} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="form-checkbox text-primary rounded"
                    checked={selectedPriceRanges.includes(range.label)}
                    onChange={() => handlePriceChange(range.label)}
                  />
                  <span className="text-gray-600">{range.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="w-full md:w-3/4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {keyword ? `Search results for "${keyword}"` : 'Shop All Products'}
            </h2>
            <select
              className="border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="featured">Sort by: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>

          {sortedProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No products found matching your criteria.</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
    </div>
  );
};

export default Shop;
