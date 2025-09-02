// src/pages/MyOrdersPage.tsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Order, OrderStatus } from '../types';
import { Link } from 'react-router-dom';
import { AxiosError } from 'axios';

// 🛠️ Type Guard เพื่อตรวจสอบว่าเป็น AxiosError
function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}

// 🛠️ Type Guard เพื่อตรวจสอบว่าข้อมูลมี property 'message'
interface ApiError {
  message: string;
}

function isApiError(data: unknown): data is ApiError {
  return typeof data === 'object' && data !== null && 'message' in data && typeof (data as ApiError).message === 'string';
}

const MyOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await api.get('/orders');
        setOrders(response.data);
      } catch (err: unknown) {
        if (isAxiosError(err) && err.response?.data && isApiError(err.response.data)) {
          setError(err.response.data.message);
        } else {
          setError('เกิดข้อผิดพลาดในการดึงข้อมูลคำสั่งซื้อ');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-yellow-500';
      case OrderStatus.PAID:
        return 'bg-green-500';
      case OrderStatus.SHIPPED:
        return 'bg-blue-500';
      case OrderStatus.DELIVERED:
        return 'bg-indigo-500';
      case OrderStatus.CANCELLED:
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) return <div className="text-center mt-10 text-gray-600">กำลังโหลดคำสั่งซื้อ...</div>;
  if (error) return <div className="text-center mt-10 text-red-600">เกิดข้อผิดพลาด: {error}</div>;

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">คำสั่งซื้อของฉัน</h1>
      
      {orders.length === 0 ? (
        <p className="text-center text-gray-500 mt-10">คุณยังไม่มีคำสั่งซื้อ</p>
      ) : (
        <div className="bg-white shadow-md rounded-lg p-6">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-col md:flex-row items-start md:items-center justify-between py-4 border-b last:border-b-0">
              <div className="flex-1 mb-4 md:mb-0">
                <h2 className="text-xl font-semibold text-gray-900">คำสั่งซื้อ #{order.id}</h2>
                <p className="text-sm text-gray-600">วันที่: {new Date(order.created_at).toLocaleDateString()}</p>
                <p className={`mt-2 text-sm font-bold uppercase`}>
                  สถานะ: <span className={`px-2 py-1 rounded-full text-white ${getStatusColor(order.status)}`}>{order.status}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">ยอดรวม: ฿{order.total_amount.toFixed(2)}</p>
                <Link to={`/orders/${order.id}`} className="mt-2 inline-block px-4 py-2 text-sm text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-600 hover:text-white">
                  ดูรายละเอียด
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;