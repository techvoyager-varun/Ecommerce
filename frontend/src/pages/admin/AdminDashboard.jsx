import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FaBox, FaUsers, FaMoneyBillWave, FaList } from 'react-icons/fa';

const AdminDashboard = () => {
  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      return data;
    },
  });

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data;
    },
  });

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: async () => {
      const { data } = await api.get('/products');
      return data;
    },
  });

  if (loadingOrders || loadingUsers || loadingProducts) return <div className="text-center py-12">Loading dashboard...</div>;

  // Calculate total sales using a loop
  let totalSales = 0;
  if (orders) {
    orders.forEach(order => {
      totalSales += order.totalPrice;
    });
  }

  const totalOrders = orders?.length || 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="space-x-4 flex">
          <Link to="/admin/productlist" className="bg-primary text-white px-4 py-2 rounded flex items-center hover:bg-red-600 transition">
            <FaList className="mr-2" /> Products
          </Link>
          <Link to="/admin/orderlist" className="bg-blue-600 text-white px-4 py-2 rounded flex items-center hover:bg-blue-700 transition">
            <FaBox className="mr-2" /> Orders
          </Link>
          <Link to="/admin/userlist" className="bg-gray-800 text-white px-4 py-2 rounded flex items-center hover:bg-gray-900 transition">
            <FaUsers className="mr-2" /> Users
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 shadow-sm border border-gray-100 flex items-center">
          <div className="p-4 rounded-full bg-blue-100 text-blue-600 mr-4">
            <FaMoneyBillWave size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Total Sales</p>
            <h3 className="text-2xl font-bold text-gray-800">${totalSales.toFixed(2)}</h3>
          </div>
        </div>
        <Link to="/admin/orderlist" className="bg-white p-6 shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 rounded-full bg-green-100 text-green-600 mr-4">
            <FaBox size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Total Orders</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalOrders}</h3>
          </div>
        </Link>
        <Link to="/admin/userlist" className="bg-white p-6 shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 rounded-full bg-purple-100 text-purple-600 mr-4">
            <FaUsers size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Users</p>
            <h3 className="text-2xl font-bold text-gray-800">{users?.length || 0}</h3>
          </div>
        </Link>
        <Link to="/admin/productlist" className="bg-white p-6 shadow-sm border border-gray-100 flex items-center hover:shadow-md transition">
          <div className="p-4 rounded-full bg-red-100 text-red-600 mr-4">
            <FaList size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Products</p>
            <h3 className="text-2xl font-bold text-gray-800">{productsData?.count || 0}</h3>
          </div>
        </Link>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivered</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders?.map((order) => (
                <tr key={order._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order._id.substring(0, 10)}...</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.user?.name || 'Unknown'}</td>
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
                    <Link to={`/order/${order._id}`} className="text-primary hover:text-red-900">Details</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;