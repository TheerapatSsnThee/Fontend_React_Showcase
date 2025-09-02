// src/pages/UserDashboardPage.tsx
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

const UserDashboardPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="flex flex-col justify-center items-center h-screen bg-gray-100 text-center">
        <div className="bg-white p-10 rounded-lg shadow-lg">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">ยินดีต้อนรับ, คุณ {user?.first_name}!</h1>
            <p className="text-gray-600">ลูกค้าเข้าสู่ระบบสำเร็จ</p>
            {/* คุณสามารถเพิ่มเนื้อหาสำหรับลูกค้าได้ที่นี่ เช่น รายการสินค้า */}
        </div>
    </div>
  );
};

export default UserDashboardPage;