// src/pages/OrderSuccessPage.tsx
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();

  return (
    <div className="flex flex-col justify-center items-center min-h-[60vh] text-center px-4">
      <div className="bg-white p-8 md:p-12 rounded-lg shadow-xl max-w-lg w-full">
        <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">ขอบคุณสำหรับคำสั่งซื้อของคุณ!</h1>
        <p className="text-gray-600 mb-6">เราได้รับคำสั่งซื้อของคุณแล้ว และจะดำเนินการตรวจสอบการชำระเงินโดยเร็วที่สุด</p>
        
        <div className="bg-gray-100 rounded-md p-4 mb-6">
            <p className="text-gray-700">หมายเลขคำสั่งซื้อของคุณคือ:</p>
            <p className="text-2xl font-bold text-indigo-600 tracking-wider">#{orderId}</p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to={`/orders/${orderId}`}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-md w-full sm:w-auto"
            >
              ดูรายละเอียดคำสั่งซื้อ
            </Link>
            <Link 
              to="/products"
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-md w-full sm:w-auto"
            >
              กลับไปหน้าสินค้า
            </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;