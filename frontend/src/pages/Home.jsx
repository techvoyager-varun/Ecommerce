import React from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import { FaShippingFast, FaHeadset, FaMoneyBillWave, FaLock } from 'react-icons/fa';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return data;
};

const Home = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  if (isLoading) return <div className="text-center py-12">Loading...</div>;
  if (error) return <div className="text-center py-12 text-red-500">Error loading products</div>;

  const products = data?.products || [];
  const featuredProducts = products.slice(0, 4);
  const topSellingProducts = products.slice(4, 8);

  return (
    <div>
      <HeroCarousel />

      {/* Features Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-center space-x-4 p-6 bg-white shadow-sm border border-gray-100 hover:shadow-md transition">
            <FaShippingFast className="text-4xl text-primary" />
            <div>
              <h4 className="font-bold text-gray-800">Free Shipping</h4>
              <p className="text-sm text-gray-500">On all orders over $50</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-6 bg-white shadow-sm border border-gray-100 hover:shadow-md transition">
            <FaHeadset className="text-4xl text-primary" />
            <div>
              <h4 className="font-bold text-gray-800">24/7 Support</h4>
              <p className="text-sm text-gray-500">We are here to help</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-6 bg-white shadow-sm border border-gray-100 hover:shadow-md transition">
            <FaMoneyBillWave className="text-4xl text-primary" />
            <div>
              <h4 className="font-bold text-gray-800">Money Back</h4>
              <p className="text-sm text-gray-500">30 days guarantee</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-6 bg-white shadow-sm border border-gray-100 hover:shadow-md transition">
            <FaLock className="text-4xl text-primary" />
            <div>
              <h4 className="font-bold text-gray-800">Secure Payment</h4>
              <p className="text-sm text-gray-500">100% protected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Featured Products</h2>
          <p className="text-gray-500">Check out our latest and greatest arrivals</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>

      {/* Banner Section */}
      <div className="bg-gray-100 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="relative h-[300px] overflow-hidden group">
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop" alt="Fashion" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-start p-8">
                <h3 className="text-white text-2xl font-bold mb-2">New Season Trends</h3>
                <p className="text-white/80 mb-4">Don't miss out on the latest fashion.</p>
                <Link to="/shop" className="bg-white text-gray-900 px-6 py-2 rounded-full font-semibold hover:bg-primary hover:text-white transition">Shop Now</Link>
              </div>
            </div>
            <div className="relative h-[300px] overflow-hidden group">
              <img src="https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=2070&auto=format&fit=crop" alt="Electronics" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-start p-8">
                <h3 className="text-white text-2xl font-bold mb-2">Latest Electronics</h3>
                <p className="text-white/80 mb-4">Upgrade your tech game today.</p>
                <Link to="/shop" className="bg-white text-gray-900 px-6 py-2 rounded-full font-semibold hover:bg-primary hover:text-white transition">Discover</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Top Selling</h2>
          <p className="text-gray-500">Our most popular products loved by customers</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {topSellingProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
