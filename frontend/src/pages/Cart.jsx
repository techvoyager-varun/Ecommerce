import React from 'react';
import { Link } from 'react-router-dom';
import { FaTrash, FaArrowLeft } from 'react-icons/fa';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';

const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data;
};

const Cart = () => {
  const queryClient = useQueryClient();

  const { data: cart, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });

  const removeFromCartMutation = useMutation({
    mutationFn: (itemId) => api.delete(`/cart/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Item removed from cart');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to remove item');
    }
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({ itemId, quantity }) => api.put(`/cart/${itemId}`, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  });

  const clearCartMutation = useMutation({
    mutationFn: () => api.delete('/cart'),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Cart cleared');
    },
  });

  const handleUpdateQuantity = (itemId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty > 0) {
      updateQuantityMutation.mutate({ itemId, quantity: newQty });
    }
  };

  if (isLoading) return <div className="text-center py-12">Loading cart...</div>;
  if (error) return <div className="text-center py-12 text-red-500">Error loading cart. Please log in.</div>;

  const cartItems = cart?.cartItems || [];

  // Calculate subtotal using a simple loop
  let subtotal = 0;
  cartItems.forEach(item => {
    subtotal += item.price * item.quantity;
  });

  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Your cart is empty</p>
          <Link to="/shop" className="bg-primary text-white px-6 py-2 rounded hover:bg-red-600 transition">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="lg:w-2/3">
            <div className="bg-white shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-gray-600">Product</th>
                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Price</th>
                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Quantity</th>
                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Total</th>
                    <th className="py-4 px-6"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cartItems.map((item) => (
                    <tr key={item._id}>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-4">
                          <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
                          <div>
                            <h3 className="font-semibold text-gray-800">{item.name}</h3>
                            {item.size && <p className="text-xs text-gray-500">Size: {item.size}</p>}
                            {item.color && <p className="text-xs text-gray-500">Color: {item.color}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center text-gray-600">${item.price}</td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity, -1)}
                            className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100 transition"
                          >-</button>
                          <span className="w-8 text-center font-semibold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item._id, item.quantity, 1)}
                            className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100 transition"
                          >+</button>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-primary">${(item.price * item.quantity).toFixed(2)}</td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => removeFromCartMutation.mutate(item._id)}
                          className="text-red-500 hover:text-red-700 transition"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-between items-center">
              <Link to="/shop" className="inline-flex items-center text-primary hover:underline">
                <FaArrowLeft className="mr-2" /> Continue Shopping
              </Link>
              <button
                onClick={() => clearCartMutation.mutate()}
                className="text-red-500 hover:text-red-700 font-semibold"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-lg text-gray-800">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
              <Link to="/checkout" className="block w-full bg-primary text-white text-center py-3 rounded font-semibold hover:bg-red-600 transition shadow-lg">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
