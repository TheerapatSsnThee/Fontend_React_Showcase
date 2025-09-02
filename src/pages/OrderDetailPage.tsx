// src/pages/OrderDetailPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Order, OrderItem, OrderStatus, Product } from '../types';

const OrderDetailPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [slipFile, setSlipFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await api.get(`/orders/${orderId}`);
                setOrder(response.data);
            } catch (err) {
                setError('ไม่พบข้อมูลคำสั่งซื้อ');
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSlipFile(e.target.files[0]);
        }
    };

    const handleSubmitSlip = async () => {
        if (!slipFile) {
            alert('กรุณาเลือกไฟล์สลิป');
            return;
        }
        const formData = new FormData();
        formData.append('slip', slipFile);

        try {
            await api.post(`/payments/${orderId}/qr-slip`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            alert('แนบสลิปสำเร็จ! คำสั่งซื้อของคุณจะถูกตรวจสอบในไม่ช้า');
            // Refresh order data
            const response = await api.get(`/orders/${orderId}`);
            setOrder(response.data);
        } catch (err) {
            alert('เกิดข้อผิดพลาดในการอัปโหลดสลิป');
        }
    };

    if (loading) return <p className="text-center p-8">กำลังโหลด...</p>;
    if (error) return <p className="text-center p-8 text-red-500">{error}</p>;
    if (!order) return null;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-4">
                <h1 className="text-2xl md:text-3xl font-bold">รายละเอียดคำสั่งซื้อ #{order.id}</h1>
                <p className="text-sm text-gray-500">วันที่สั่งซื้อ: {new Date(order.created_at).toLocaleDateString()}</p>
            </div>
            
            {/* Payment Section */}
            {order.status === OrderStatus.PENDING && (
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 mb-6 rounded-r-lg" role="alert">
                    <p className="font-bold">รอการชำระเงิน</p>
                    <p>กรุณาชำระเงินและแนบสลิปเพื่อยืนยันคำสั่งซื้อ</p>
                    <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                            accept="image/png, image/jpeg, image/jpg"
                        />
                        <button 
                            onClick={handleSubmitSlip} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 whitespace-nowrap"
                            disabled={!slipFile}
                        >
                            ยืนยันการชำระเงิน
                        </button>
                    </div>
                    {slipFile && <p className="text-sm mt-2 text-gray-600">ไฟล์ที่เลือก: {slipFile.name}</p>}
                </div>
            )}
            
            {/* Order Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Items and Summary */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">รายการสินค้า</h2>
                    <div className="space-y-4">
                        {order.items.map((item: OrderItem) => (
                             <div key={item.id} className="flex items-center gap-4">
                                <img 
                                    src={`http://localhost:3001${item.product?.images?.[0]?.url}`} 
                                    alt={item.product?.title}
                                    className="w-16 h-16 object-cover rounded-md"
                                />
                                <div className="flex-grow">
                                    <p className="font-semibold">{item.product?.title || 'Product not found'}</p>
                                    <p className="text-sm text-gray-600">จำนวน: {item.quantity}</p>
                                </div>
                                <p className="font-semibold">฿{Number(item.price_at_purchase).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                    <hr className="my-4"/>
                    <div className="space-y-2 text-right">
                        <p>ส่วนลด: <span className="font-semibold">- ฿{Number(order.discount_amount).toFixed(2)}</span></p>
                        <p className="text-xl font-bold">ยอดรวมสุทธิ: <span className="text-indigo-600">฿{Number(order.total_amount).toFixed(2)}</span></p>
                    </div>
                </div>

                {/* Right Column: Status and Shipping */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4">สถานะคำสั่งซื้อ</h2>
                    <p className="text-lg font-semibold text-indigo-600 capitalize">{order.status}</p>
                    
                    <h2 className="text-xl font-bold mt-6 mb-4">ข้อมูลการจัดส่ง</h2>
                    <div className="text-gray-700 space-y-1">
                        <p>{order.user?.first_name} {order.user?.last_name}</p>
                        <p>{order.user?.phone_number}</p>
                        <p>{order.user?.address}</p>
                    </div>
                </div>
            </div>
            <div className="mt-6 text-center">
                <Link to="/products" className="text-indigo-600 hover:underline">กลับไปหน้าสินค้า</Link>
            </div>
        </div>
    );
};

export default OrderDetailPage;
