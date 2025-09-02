// src/pages/admin/PromotionManagementPage.tsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchAdminPromotions, deletePromotion } from '../../store/promotionSlice'; // 🛠️ Import deletePromotion
import { Promotion } from '../../types';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

const PromotionManagementPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { promotions, status, error } = useSelector((state: RootState) => state.adminPromotions);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchAdminPromotions());
    }
  }, [status, dispatch]);

  const handleDeletePromotion = (id: number) => {
    if (window.confirm(`คุณต้องการลบโปรโมชั่น #${id} หรือไม่?`)) {
      dispatch(deletePromotion(id)); // 🛠️ เรียกใช้ deletePromotion thunk
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">จัดการโปรโมชั่น</h1>
        <Link
          to="/admin/promotions/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-indigo-700"
        >
          <FaPlus /> เพิ่มโปรโมชั่นใหม่
        </Link>
      </div>

      {status === 'loading' && (
        <div className="text-center text-gray-600">กำลังโหลดโปรโมชั่น...</div>
      )}
      {status === 'failed' && (
        <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
      )}

      {status === 'succeeded' && promotions.length > 0 && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">โค้ด</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">รายละเอียด</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ประเภท</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ค่า</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">สถานะ</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {promotions.map((promo: Promotion) => (
                <tr key={promo.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{promo.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{promo.code}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{promo.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{promo.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{promo.value}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${promo.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {promo.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link to={`/admin/promotions/edit/${promo.id}`} className="text-indigo-600 hover:text-indigo-900 mr-4">
                      <FaEdit />
                    </Link>
                    <button onClick={() => handleDeletePromotion(promo.id)} className="text-red-600 hover:text-red-900">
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

export default PromotionManagementPage;