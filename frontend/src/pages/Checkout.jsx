import React, { useState } from 'react';
import { FaCreditCard, FaPaypal } from 'react-icons/fa';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data;
};

const Checkout = () => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });

  const createOrderMutation = useMutation({
    mutationFn: (orderData) => api.post('/orders', orderData),
    onSuccess: () => {
      toast.success('Order placed successfully!');
      // Clear cart after order
      api.delete('/cart').then(() => {
        queryClient.invalidateQueries(['cart']);
        navigate('/');
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to place order');
    },
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cart || cart.cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Calculate items price using a loop
    let itemsPrice = 0;
    cart.cartItems.forEach(item => {
      itemsPrice += item.price * item.quantity;
    });

    const shippingPrice = itemsPrice > 50 ? 0 : 10;
    const taxPrice = 0;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    createOrderMutation.mutate({
      orderItems: cart.cartItems,
      shippingAddress: formData,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });
  };

  if (isLoading) return <div className="text-center py-12">Loading...</div>;

  const cartItems = cart?.cartItems || [];
  
  // Calculate subtotal using a loop
  let subtotal = 0;
  cartItems.forEach(item => {
    subtotal += item.price * item.quantity;
  });

  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
        {/* Billing Details */}
        <div className="lg:w-2/3">
          <div className="bg-white p-8 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Shipping Details</h2>
            <form id="checkout-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-gray-600 text-sm font-semibold mb-2">Address</label>
                <input 
                  type="text" 
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                  placeholder="House number and street name" 
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-2">City</label>
                <input 
                  type="text" 
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-2">Postcode / ZIP</label>
                <input 
                  type="text" 
                  name="postalCode"
                  required
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-600 text-sm font-semibold mb-2">Country</label>
                <input 
                  type="text" 
                  name="country"
                  required
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                />
              </div>
            </form>
          </div>
        </div>

        {/* Order Summary & Payment */}
        <div className="lg:w-1/3">
          <div className="bg-white p-8 shadow-sm border border-gray-100 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Your Order</h2>
            <div className="space-y-4 mb-6 border-b border-gray-100 pb-6">
                {cartItems.map((item) => (
                  <div key={item.product} className="flex justify-between text-gray-600">
                      <span>{item.name} x {item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
            </div>
            <div className="space-y-2 mb-6">
                <div className="flex justify-between font-semibold text-gray-700">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-700">
                    <span>Shipping</span>
                    <span>${shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-xl text-primary pt-4 border-t border-gray-100">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                </div>
            </div>

            <h3 className="font-bold text-gray-800 mb-4">Payment Method</h3>
            <div className="space-y-3 mb-6">
                <label className={`flex items-center p-4 border rounded cursor-pointer transition ${paymentMethod === 'card' ? 'border-primary bg-red-50' : 'border-gray-200'}`}>
                    <input 
                        type="radio" 
                        name="payment" 
                        value="card" 
                        checked={paymentMethod === 'card'} 
                        onChange={() => setPaymentMethod('card')}
                        className="text-primary focus:ring-primary" 
                    />
                    <span className="ml-3 font-semibold text-gray-700 flex items-center"><FaCreditCard className="mr-2"/> Credit Card</span>
                </label>
                <label className={`flex items-center p-4 border rounded cursor-pointer transition ${paymentMethod === 'paypal' ? 'border-primary bg-red-50' : 'border-gray-200'}`}>
                    <input 
                        type="radio" 
                        name="payment" 
                        value="paypal" 
                        checked={paymentMethod === 'paypal'} 
                        onChange={() => setPaymentMethod('paypal')}
                        className="text-primary focus:ring-primary" 
                    />
                    <span className="ml-3 font-semibold text-gray-700 flex items-center"><FaPaypal className="mr-2"/> PayPal</span>
                </label>
            </div>

            <button 
              type="submit" 
              form="checkout-form"
              className="w-full bg-primary text-white py-3 rounded font-bold hover:bg-red-600 transition shadow-lg"
            >
                Place Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
