import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaStar, FaShoppingCart, FaHeart } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

const ProductDetails = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  const { rating, comment } = reviewForm;

  const queryClient = useQueryClient();
  const { user } = useSelector((state) => state.auth);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id),
  });

  const handleReviewChange = (e) => {
    setReviewForm({ ...reviewForm, [e.target.name]: e.target.value });
  };

  const addToCartMutation = useMutation({
    mutationFn: (data) => api.post('/cart', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success(`Added ${quantity} ${product.name} to cart!`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart. Please login.');
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (reviewData) => api.post(`/products/${id}/reviews`, reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries(['product', id]);
      toast.success('Review submitted successfully');
      setReviewForm({ rating: 5, comment: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Review submission failed');
    },
  });

  // Fetch related products (same category)
  const { data: relatedData } = useQuery({
    queryKey: ['relatedProducts', product?.category],
    queryFn: async () => {
      const { data } = await api.get(`/products?category=${product?.category}`);
      return data;
    },
    enabled: !!product?.category,
  });

  if (isLoading) return <div className="text-center py-12">Loading...</div>;
  if (error || !product) return <div className="text-center py-12">Product not found</div>;

  const relatedProducts = relatedData?.products
    ? relatedData.products.filter(p => p._id !== product._id).slice(0, 4)
    : [];

  // Find variant based on selected size and color
  const findVariant = () => {
    if (!selectedSize || !selectedColor || !product.variants || product.variants.length === 0) {
      return null;
    }
    let foundVariant = null;
    for (let i = 0; i < product.variants.length; i++) {
      if (product.variants[i].size === selectedSize && product.variants[i].color === selectedColor) {
        foundVariant = product.variants[i];
        break;
      }
    }
    return foundVariant;
  };

  const currentVariant = findVariant();
  const currentPrice = currentVariant ? currentVariant.price : product.price;
  const currentStock = currentVariant ? currentVariant.stock : product.countInStock;
  const maxQuantity = currentStock > 0 ? currentStock : 1;

  const handleAddToCart = () => {
    if (product.variants && product.variants.length > 0 && (!selectedSize || !selectedColor)) {
      toast.error('Please select size and color');
      return;
    }
    if (quantity > currentStock) {
      toast.error(`Only ${currentStock} items available in stock`);
      return;
    }
    addToCartMutation.mutate({
      productId: product._id || product.id,
      quantity,
      size: selectedSize,
      color: selectedColor,
      price: currentPrice
    });
  };

  const submitHandler = (e) => {
    e.preventDefault();
    reviewMutation.mutate({ rating, comment });
  };

  // Helper function to render stars
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'} />
      );
    }
    return stars;
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="bg-white shadow-sm border border-gray-100 overflow-hidden mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden border border-gray-200">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.name}</h1>
            <div className="flex items-center mb-4">
              <div className="flex text-yellow-400 mr-2">
                {renderStars(product.rating)}
              </div>
              <span className="text-gray-500 text-sm">({product.numReviews || 0} reviews)</span>
            </div>

            <div className="flex items-center space-x-4 mb-6">
              <span className="text-3xl font-bold text-primary">${currentPrice.toFixed(2)}</span>
              {product.oldPrice && (
                <span className="text-xl text-gray-400 line-through">${product.oldPrice}</span>
              )}
              {product.discount && (
                <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-sm font-bold">
                  {product.discount}% OFF
                </span>
              )}
            </div>

            <div className="mb-4">
              <span className={`px-3 py-1 text-sm font-semibold ${currentStock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {currentStock > 0 ? `In Stock: ${currentStock} available` : 'Out of Stock'}
              </span>
            </div>

            <p className="text-gray-600 mb-6 leading-relaxed">
              {product.description}
            </p>

            <div className="border-t border-b border-gray-100 py-6 mb-6">
              {product.availableColors && product.availableColors.length > 0 && (
                <div className="flex items-center space-x-4 mb-4">
                  <span className="font-semibold text-gray-700">Color:</span>
                  <div className="flex space-x-2 flex-wrap">
                    {product.availableColors.map((color) => {
                      const isAvailable = !selectedSize || product.variants.some(v => v.size === selectedSize && v.color === color && v.stock > 0);
                      const colorMap = {
                        'Black': 'bg-black',
                        'White': 'bg-white border-gray-400',
                        'Blue': 'bg-blue-600',
                        'Red': 'bg-red-500',
                        'Green': 'bg-green-500',
                        'Yellow': 'bg-yellow-400',
                        'Gray': 'bg-gray-500',
                        'Pink': 'bg-pink-500',
                        'Purple': 'bg-purple-500',
                        'Orange': 'bg-orange-500',
                      };
                      return (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          disabled={!isAvailable}
                          className={`w-8 h-8 rounded-full ${colorMap[color] || 'bg-gray-300'} border-2 ${selectedColor === color ? 'ring-2 ring-primary border-primary' : 'border-white ring-2 ring-gray-200'} ${!isAvailable ? 'opacity-20 cursor-not-allowed' : 'hover:scale-110 transition'}`}
                          title={isAvailable ? color : `${color} (Not available for selected size)`}
                        ></button>
                      );
                    })}
                  </div>
                  {selectedColor && <span className="text-sm text-gray-600">{selectedColor}</span>}
                </div>
              )}
              {product.availableSizes && product.availableSizes.length > 0 && (
                <div className="flex items-center space-x-4">
                  <span className="font-semibold text-gray-700">Size:</span>
                  <div className="flex space-x-2 flex-wrap">
                    {product.availableSizes.map((size) => {
                      const isAvailable = !selectedColor || product.variants.some(v => v.color === selectedColor && v.size === size && v.stock > 0);
                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          disabled={!isAvailable}
                          className={`px-3 py-1 border ${selectedSize === size ? 'border-primary text-primary bg-primary/10' : 'border-gray-300'} ${!isAvailable ? 'opacity-30 cursor-not-allowed' : 'hover:border-primary hover:text-primary transition'}`}
                          title={isAvailable ? size : `${size} (Not available for selected color)`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4 mb-8">
              <div className="flex items-center border border-gray-300 rounded">
                <button
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 transition"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >-</button>
                <span className="px-4 py-2 font-semibold text-gray-800">{quantity}</span>
                <button
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 transition"
                  onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                  disabled={quantity >= maxQuantity}
                >+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={currentStock === 0}
                className={`flex-1 ${currentStock === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-red-600'} text-white px-8 py-3 rounded font-semibold transition flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5`}
              >
                <FaShoppingCart />
                <span>{currentStock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
              <button className="p-3 border border-gray-300 rounded hover:border-primary hover:text-primary transition">
                <FaHeart size={20} />
              </button>
            </div>

            <div className="text-sm text-gray-500 space-y-2">
              <p><span className="font-semibold text-gray-700">Category:</span> {product.category}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Reviews</h2>
          {(!product.reviews || product.reviews.length === 0) && <div className="bg-blue-50 text-blue-800 p-4 rounded">No Reviews</div>}
          <div className="space-y-6">
            {product.reviews && product.reviews.map((review) => (
              <div key={review._id} className="bg-white p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <strong className="text-gray-800">{review.name}</strong>
                  <div className="flex text-yellow-400 text-sm">
                    {renderStars(review.rating)}
                  </div>
                </div>
                <p className="text-gray-500 text-sm mb-2">{review.createdAt ? review.createdAt.substring(0, 10) : ''}</p>
                <p className="text-gray-600">{review.comment}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Write a Customer Review</h2>
          {user ? (
            <form onSubmit={submitHandler} className="bg-white p-6 shadow-sm border border-gray-100">
              <div className="mb-4">
                <label className="block text-gray-600 text-sm font-semibold mb-2">Rating</label>
                <select
                  value={rating}
                  name="rating"
                  onChange={handleReviewChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary"
                >
                  <option value="">Select...</option>
                  <option value="1">1 - Poor</option>
                  <option value="2">2 - Fair</option>
                  <option value="3">3 - Good</option>
                  <option value="4">4 - Very Good</option>
                  <option value="5">5 - Excellent</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-600 text-sm font-semibold mb-2">Comment</label>
                <textarea
                  value={comment}
                  name="comment"
                  onChange={handleReviewChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary h-32"
                  placeholder="Write your review here..."
                ></textarea>
              </div>
              <button
                type="submit"
                className="bg-primary text-white px-6 py-2 rounded font-bold hover:bg-red-600 transition"
              >
                Submit Review
              </button>
            </form>
          ) : (
            <div className="bg-gray-100 p-4 rounded text-gray-600">
              Please <Link to="/login" className="text-primary font-bold hover:underline">sign in</Link> to write a review
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <div key={p._id} className="bg-white p-4 shadow-sm border border-gray-100 group transition hover:shadow-md">
                <Link to={`/product/${p._id}`}>
                  <div className="aspect-square overflow-hidden mb-4 bg-gray-50">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <h3 className="font-bold text-gray-800 mb-1 truncate">{p.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-primary font-bold">${p.price.toFixed(2)}</span>
                    <div className="flex items-center text-xs text-yellow-400">
                      <FaStar className="mr-1" />
                      <span className="text-gray-500">{p.rating}</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
