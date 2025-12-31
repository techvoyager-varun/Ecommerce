import React from 'react';
import { FaStar, FaShoppingCart } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const ProductCard = ({ product }) => {
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: (data) => api.post('/cart', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Added to cart!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart. Please login.');
    },
  });

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCartMutation.mutate({ productId: product._id || product.id, quantity: 1 });
  };

  // Helper function to render stars easily
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar 
          key={i} 
          className={`text-xs ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} 
        />
      );
    }
    return stars;
  };

  return (
    <Link to={`/product/${product._id || product.id}`} className="group bg-white shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100">
      <div className="relative overflow-hidden aspect-square">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
        />
        <div className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm p-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition">
            <FaShoppingCart className="text-gray-700 hover:text-primary" onClick={handleAddToCart} />
        </div>
        {product.discount && (
            <span className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
                -{product.discount}%
            </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center mb-1">
            {renderStars(product.rating)}
            <span className="text-xs text-gray-400 ml-1">({product.numReviews || 0})</span>
        </div>
        <h3 className="font-semibold text-gray-800 mb-1 truncate group-hover:text-primary transition">{product.name}</h3>
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-primary">${product.price}</span>
                {product.oldPrice && (
                    <span className="text-sm text-gray-400 line-through">${product.oldPrice}</span>
                )}
            </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
