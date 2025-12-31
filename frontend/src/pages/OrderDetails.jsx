import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FaArrowLeft } from 'react-icons/fa';

const OrderDetails = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await api.get(`/orders/${id}`);
      return data;
    },
  });

  const deliverOrderMutation = useMutation({
    mutationFn: () => api.put(`/orders/${id}/deliver`),
    onSuccess: () => {
      queryClient.invalidateQueries(['order', id]);
      toast.success('Order marked as delivered');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const payOrderMutation = useMutation({
    mutationFn: () => api.put(`/orders/${id}/pay`),
    onSuccess: () => {
      queryClient.invalidateQueries(['order', id]);
      toast.success('Order marked as paid');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const handleDeliver = () => {
    deliverOrderMutation.mutate();
  };

  const handlePay = () => {
    payOrderMutation.mutate();
  };

  if (isLoading) return <div className="text-center py-12">Loading order...</div>;
  if (error) return <div className="text-center py-12 text-red-500">Error loading order</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <Link to={user && user.isAdmin ? "/admin/orderlist" : "/profile"} className="inline-flex items-center text-gray-600 hover:text-primary mb-6">
        <FaArrowLeft className="mr-2" /> {user && user.isAdmin ? "Back to Order List" : "Back to Profile"}
      </Link>

      <h1 className="text-3xl font-bold text-gray-800 mb-8">Order {order._id}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Shipping */}
          <div className="bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Shipping</h2>
            <p className="mb-2"><span className="font-semibold">Name:</span> {order.user.name}</p>
            <p className="mb-2"><span className="font-semibold">Email:</span> <a href={`mailto:${order.user.email}`} className="text-primary hover:underline">{order.user.email}</a></p>
            <p className="mb-4">
              <span className="font-semibold">Address:</span> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
            </p>
            {order.isDelivered ? (
              <div className="bg-green-100 text-green-800 px-4 py-2 rounded">Delivered on {order.deliveredAt?.substring(0, 10)}</div>
            ) : (
              <div className="bg-red-100 text-red-800 px-4 py-2 rounded">Not Delivered</div>
            )}
          </div>

          {/* Payment */}
          <div className="bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Method</h2>
            <p className="mb-4"><span className="font-semibold">Method:</span> {order.paymentMethod}</p>
            {order.isPaid ? (
              <div className="bg-green-100 text-green-800 px-4 py-2 rounded">Paid on {order.paidAt?.substring(0, 10)}</div>
            ) : (
              <div className="bg-red-100 text-red-800 px-4 py-2 rounded">Not Paid</div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Order Items</h2>
            {order.orderItems.length === 0 ? (
              <p>Order is empty</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                      <Link to={`/product/${item.product}`} className="text-gray-800 hover:text-primary font-medium">
                        {item.name}
                      </Link>
                    </div>
                    <div className="text-gray-600">
                      {item.qty} x ${item.price} = ${(item.qty * item.price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
            <div className="space-y-3 border-b border-gray-100 pb-4 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Items</span>
                <span>${order.itemsPrice?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>${order.shippingPrice?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>${order.taxPrice?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-gray-800 pt-2">
                <span>Total</span>
                <span>${order.totalPrice?.toFixed(2)}</span>
              </div>
            </div>

            {/* Admin Actions */}
            {user && user.isAdmin && !order.isPaid && (
              <button
                onClick={handlePay}
                className="w-full bg-green-600 text-white py-3 rounded font-bold hover:bg-green-700 transition shadow-lg mb-4"
              >
                Mark As Paid
              </button>
            )}

            {user && user.isAdmin && order.isPaid && !order.isDelivered && (
              <button
                onClick={handleDeliver}
                className="w-full bg-primary text-white py-3 rounded font-bold hover:bg-red-600 transition shadow-lg"
              >
                Mark As Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
