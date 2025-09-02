import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchDashboardStats, fetchSalesOverTime } from "../store/adminSlice";
import { Order, OrderStatus, User } from '../types';
import SalesLineChart from './admin/components/SalesLineChart';

const AdminDashboardPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { stats, status, error, salesData, chartStatus } = useSelector((state: RootState) => state.admin);
  const [activeRange, setActiveRange] = useState('all');

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchSalesOverTime());
  }, [dispatch]);

  const handleDateRangeChange = (range: string) => {
    setActiveRange(range);
    let startDate: string | undefined;
    let endDate: string | undefined = new Date().toISOString();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (range) {
      case 'today':
        startDate = today.toISOString();
        break;
      case '7days':
        const last7Days = new Date(today);
        last7Days.setDate(today.getDate() - 7);
        startDate = last7Days.toISOString();
        break;
      case '30days':
        const last30Days = new Date(today);
        last30Days.setDate(today.getDate() - 30);
        startDate = last30Days.toISOString();
        break;
      case 'all':
      default:
        startDate = undefined;
        endDate = undefined;
        break;
    }
    dispatch(fetchDashboardStats({ startDate, endDate }));
    dispatch(fetchSalesOverTime({ startDate, endDate }));
  };

  const getStatusColor = (orderStatus: OrderStatus) => {
    switch (orderStatus) {
      case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
      case OrderStatus.PAID: return 'bg-green-100 text-green-800';
      case OrderStatus.SHIPPED: return 'bg-blue-100 text-blue-800';
      case OrderStatus.PROCESSING: return 'bg-purple-100 text-purple-800';
      case OrderStatus.DELIVERED: return 'bg-teal-100 text-teal-800';
      case OrderStatus.CANCELLED: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUserName = (user: Partial<User> | undefined) => {
    if (!user) return 'N/A';
    return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'N/A';
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg shadow-sm">
          {['all', 'today', '7days', '30days'].map(range => {
            const labels: { [key: string]: string } = { all: 'All Time', today: 'Today', '7days': 'Last 7 Days', '30days': 'Last 30 Days' };
            return (
              <button
                key={range}
                onClick={() => handleDateRangeChange(range)}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${activeRange === range ? 'bg-indigo-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {labels[range]}
              </button>
            )
          })}
        </div>
      </div>

      {status === 'loading' && (
        <div className="text-center text-gray-600">กำลังโหลดข้อมูล...</div>
      )}
      {status === 'failed' && (
        <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
      )}

      {status === 'succeeded' && stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <p className="text-sm font-medium text-gray-500">ยอดขายรวม</p>
              <p className="mt-1 text-3xl font-semibold text-gray-900">฿{Number(stats.totalSales).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <p className="text-sm font-medium text-gray-500">จำนวนคำสั่งซื้อ</p>
              <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalOrders.toLocaleString()}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <p className="text-sm font-medium text-gray-500">ผู้ใช้ใหม่</p>
              <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.newUsers.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
             <h2 className="text-xl font-bold text-gray-900 mb-4">Sales Trend</h2>
             {chartStatus === 'loading' && <div className="text-center p-16">Loading Chart...</div>}
             {chartStatus === 'succeeded' && <SalesLineChart data={salesData} />}
             {chartStatus === 'failed' && <div className="text-center p-16 text-red-500">Failed to load chart data.</div>}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">ออเดอร์ล่าสุด</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ลูกค้า</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ยอดรวม</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">สถานะ</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">วันที่</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.recentOrders.map((order: Order) => (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getUserName(order.user)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">฿{Number(order.total_amount).toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;