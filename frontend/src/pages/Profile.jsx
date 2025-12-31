import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { updateProfileSuccess } from '../redux/authSlice';
import toast from 'react-hot-toast';
import { FaUser, FaBoxOpen, FaMapMarkerAlt } from 'react-icons/fa';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });

  const { name, email, password, confirmPassword, address, city, postalCode, country } = formData;

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
        address: user.address || '',
        city: user.city || '',
        postalCode: user.postalCode || '',
        country: user.country || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (userData) => {
      const { data } = await api.put('/auth/profile', userData);
      return data;
    },
    onSuccess: (data) => {
      dispatch(updateProfileSuccess(data));
      toast.success('Profile updated successfully');
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    updateProfileMutation.mutate({
      name,
      email,
      password,
      address,
      city,
      postalCode,
      country,
    });
  };

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const { data } = await api.get('/orders/myorders');
      return data;
    },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Form */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <FaUser className="mr-2 text-primary" /> User Profile
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-1">Name</label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                  value={name}
                  name="name"
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                  value={email}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                  placeholder="Leave blank to keep unchanged"
                  value={password}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm font-semibold mb-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={handleChange}
                />
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <FaMapMarkerAlt className="mr-2 text-primary" /> Address
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-600 text-sm font-semibold mb-1">Address</label>
                    <input
                      type="text"
                      name="address"
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                      value={address}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-600 text-sm font-semibold mb-1">City</label>
                      <input
                        type="text"
                        name="city"
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                        value={city}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 text-sm font-semibold mb-1">Postal Code</label>
                      <input
                        type="text"
                        name="postalCode"
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                        value={postalCode}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-600 text-sm font-semibold mb-1">Country</label>
                    <input
                      type="text"
                      name="country"
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-primary"
                      value={country}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-white py-2 rounded font-bold hover:bg-red-600 transition"
              >
                Update Profile
              </button>
            </form>
          </div>
        </div>

        {/* Orders List */}
        <div className="md:col-span-2">
          <div className="bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <FaBoxOpen className="mr-2 text-primary" /> My Orders
            </h2>
            {loadingOrders ? (
              <div className="text-center py-8">Loading orders...</div>
            ) : orders && orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivered</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order._id.substring(0, 10)}...</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.createdAt.substring(0, 10)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${order.totalPrice}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {order.isPaid ? (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Paid</span>
                          ) : (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Not Paid</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {order.isDelivered ? (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Delivered</span>
                          ) : (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Pending</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Link to={`/order/${order._id}`} className="text-primary hover:text-red-900 font-semibold transition">View Details</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">You have no orders yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;