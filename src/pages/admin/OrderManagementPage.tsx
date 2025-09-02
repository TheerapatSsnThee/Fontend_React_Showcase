import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchAdminOrders, updateOrderStatus } from '../../store/orderSlice';
import { Order, OrderStatus } from '../../types';
import { FaTrash } from 'react-icons/fa';

const OrderManagementPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { orders, status, error } = useSelector((state: RootState) => state.adminOrders);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchAdminOrders());
    }
  }, [status, dispatch]);

  const handleUpdateStatus = (orderId: number, newStatus: OrderStatus) => {
    if (window.confirm(`คุณต้องการเปลี่ยนสถานะคำสั่งซื้อ #${orderId} เป็น ${newStatus} หรือไม่?`)) {
      dispatch(updateOrderStatus({ orderId, status: newStatus }));
    }
  };

  const getStatusColor = (orderStatus: OrderStatus) => {
    switch (orderStatus) {
      case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
      case OrderStatus.PAID: return 'bg-green-100 text-green-800';
      case OrderStatus.PROCESSING: return 'bg-blue-100 text-blue-800';
      case OrderStatus.SHIPPED: return 'bg-indigo-100 text-indigo-800';
      case OrderStatus.DELIVERED: return 'bg-purple-100 text-purple-800';
      case OrderStatus.CANCELLED: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDeleteOrder = (orderId: number) => {
    if (window.confirm(`คุณต้องการลบคำสั่งซื้อ #${orderId} หรือไม่? (ฟังก์ชันนี้ยังไม่ถูกเชื่อมต่อ)`)) {
      // Logic for deleting an order will be implemented in the future
      console.log(`Deleting order #${orderId}`);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">จัดการคำสั่งซื้อ</h1>

      {status === 'loading' && (
        <div className="text-center text-gray-600">กำลังโหลดคำสั่งซื้อ...</div>
      )}
      {status === 'failed' && (
        <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
      )}

      {status === 'succeeded' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ยอดรวม</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">สถานะ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">วันที่</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order: Order) => (
                <tr key={order.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                  {/* --- ส่วนที่แก้ไข --- */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">฿{Number(order.total_amount).toFixed(2)}</td>
                  {/* --- สิ้นสุดส่วนที่แก้ไข --- */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <select
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value as OrderStatus)}
                      value={order.status}
                      className="px-2 py-1 border rounded-md text-gray-700"
                    >
                      {Object.values(OrderStatus).map(status => (
                        <option key={status} value={status}>{status.toUpperCase()}</option>
                      ))}
                    </select>
                    <button onClick={() => handleDeleteOrder(order.id)} className="ml-4 text-red-600 hover:text-red-900">
                        <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrderManagementPage;