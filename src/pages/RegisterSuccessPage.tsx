// src/pages/RegisterSuccessPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const RegisterSuccessPage: React.FC = () => {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-gray-100 text-center">
      <div className="bg-white p-10 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-green-500 mb-4">✅ สมัครสมาชิกสำเร็จ!</h1>
        <p className="text-gray-700 mb-6">บัญชีของคุณถูกสร้างเรียบร้อยแล้ว กรุณาเข้าสู่ระบบเพื่อใช้งาน</p>
        <Link 
          to="/login" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded"
        >
          ไปที่หน้า Login
        </Link>
      </div>
    </div>
  );
};

export default RegisterSuccessPage;