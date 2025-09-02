import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AxiosError } from 'axios';
import { clearCartLocal } from '../store/cartSlice';
import { Order } from '../types';
import { FaUniversity, FaWallet, FaUpload, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

interface ApiError {
  message: string;
}

const CheckoutPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { items: cartItems } = useSelector((state: RootState) => state.cart);
  const { user } = useSelector((state: RootState) => state.auth);

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentSlip, setPaymentSlip] = useState<File | null>(null);

  const [shippingInfo, setShippingInfo] = useState({
    shipping_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    shipping_phone: user?.phone_number || '',
    shipping_address_line1: user?.address?.split(',')[0] || '',
    shipping_subdistrict: '',
    shipping_district: '',
    shipping_province: '',
    shipping_postal_code: '',
  });

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setShippingInfo({ ...shippingInfo, shipping_phone: value });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentSlip(e.target.files[0]);
      setError(null);
    }
  };

  const handleRemoveSlip = () => {
    setPaymentSlip(null);
  };

  const handleCheckout = async () => {
    if (Object.values(shippingInfo).some(field => field === '')) {
        setError('กรุณากรอกข้อมูลการจัดส่งให้ครบถ้วน');
        return;
    }
    if (shippingInfo.shipping_phone.length !== 10) {
        setError('เบอร์โทรศัพท์ต้องมี 10 หลัก');
        return;
    }
    if (!paymentSlip) {
        setError('กรุณาแนบรูปภาพสลิปการโอนเงิน');
        return;
    }
    
    setIsCheckingOut(true);
    setError(null);

    try {
      const orderResponse = await api.post<Order>('/orders/checkout', {
        ...shippingInfo
      });
      const orderId = orderResponse.data.id;

      const formData = new FormData();
      formData.append('slip', paymentSlip);
      
      await api.post(`/payments/${orderId}/qr-slip`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      dispatch(clearCartLocal());
      toast.success('สร้างคำสั่งซื้อและแนบสลิปสำเร็จ!');
      navigate(`/order-success/${orderId}`);
    } catch (err: unknown) {
        const error = err as AxiosError<ApiError>;
        setError(error.response?.data?.message || 'เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ หรือแนบสลิป');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  }, [cartItems]);

  const finalTotal = subtotal;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">ยืนยันคำสั่งซื้อและชำระเงิน</h1>
      {cartItems.length === 0 ? (
        <p className="text-center text-gray-500">ตะกร้าสินค้าว่างเปล่า...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white shadow-md rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">ข้อมูลการจัดส่ง</h2>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">ชื่อ-นามสกุล ผู้รับ</label>
                            <input type="text" name="shipping_name" value={shippingInfo.shipping_name} onChange={handleShippingChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">เบอร์โทรศัพท์</label>
                            <input type="tel" name="shipping_phone" value={shippingInfo.shipping_phone} onChange={handlePhoneChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required maxLength={10} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">บ้านเลขที่, หมู่, ถนน</label>
                        <textarea name="shipping_address_line1" value={shippingInfo.shipping_address_line1} onChange={handleShippingChange} rows={2} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required></textarea>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">จังหวัด</label>
                            <input type="text" name="shipping_province" value={shippingInfo.shipping_province} onChange={handleShippingChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">อำเภอ/เขต</label>
                            <input type="text" name="shipping_district" value={shippingInfo.shipping_district} onChange={handleShippingChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700">ตำบล/แขวง</label>
                            <input type="text" name="shipping_subdistrict" value={shippingInfo.shipping_subdistrict} onChange={handleShippingChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">รหัสไปรษณีย์</label>
                            <input type="text" name="shipping_postal_code" value={shippingInfo.shipping_postal_code} onChange={handleShippingChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                    </div>
                </div>
            </div>
             <div className="bg-white shadow-md rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">รายการสินค้า</h2>
              {cartItems.map((item) => (
                <div key={`${item.product.id}-${item.variantId}`} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div className="flex items-center gap-4">
                    <img
                      src={`http://localhost:3001${item.product.images?.[0]?.url}`}
                      alt={item.product.title}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.product.title}</h3>
                      <p className="text-sm text-gray-600">จำนวน: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">฿{(Number(item.product.price) * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="w-full space-y-6">
            <div className="bg-white shadow-md rounded-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-4">สรุปยอดคำสั่งซื้อ</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                    <span>ราคารวม:</span>
                    <span>฿{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
                    <span>ยอดที่ต้องชำระ:</span>
                    <span>฿{finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white shadow-md rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">ช่องทางการชำระเงิน</h2>
                <p className="text-gray-600 mb-4">กรุณาโอนเงินมายังบัญชีด้านล่าง และแนบสลิปการโอนเงินเพื่อยืนยันคำสั่งซื้อ</p>
                
                <div className="space-y-4 mb-6">
                    <div className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-2">
                            <FaUniversity className="text-xl text-indigo-600"/>
                            <h3 className="text-lg font-semibold">โอนผ่านบัญชีธนาคาร</h3>
                        </div>
                        <p><strong>ธนาคาร:</strong> กสิกรไทย</p>
                        <p><strong>ชื่อบัญชี:</strong> บริษัท อีคอมเมิร์ซ จำกัด</p>
                        <p><strong>เลขที่บัญชี:</strong> 123-4-56789-0</p>
                    </div>
                    <div className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-2">
                            <FaWallet className="text-xl text-red-500"/>
                            <h3 className="text-lg font-semibold">TrueMoney Wallet</h3>
                        </div>
                        <p><strong>ชื่อวอลเล็ต:</strong> E-Commerce Shop</p>
                        <p><strong>เบอร์โทรศัพท์:</strong> 081-234-5678</p>
                    </div>
                </div>

                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <FaUpload className="text-blue-500"/> แนบรูปภาพสลิปการโอนเงิน
                </h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center relative hover:border-gray-400 transition duration-200">
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                    />
                    {paymentSlip ? (
                        <div className="flex flex-col items-center">
                            <img 
                                src={URL.createObjectURL(paymentSlip)} 
                                alt="Payment Slip Preview" 
                                className="max-w-full h-32 object-contain rounded-md mb-2" 
                            />
                            <p className="text-gray-700 font-medium">{paymentSlip.name}</p>
                            <button 
                                onClick={handleRemoveSlip} 
                                className="mt-2 text-red-600 hover:text-red-800 text-sm flex items-center gap-1"
                            >
                                <FaTimesCircle /> ลบสลิป
                            </button>
                        </div>
                    ) : (
                        <p className="text-gray-500">ลากและวางรูปภาพที่นี่ หรือ คลิกเพื่อเลือกไฟล์</p>
                    )}
                </div>
            </div>
            
            {error && <p className="text-red-500 mt-4 text-sm text-center">{error}</p>}
            
            <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full rounded-md bg-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:bg-gray-400"
            >
                {isCheckingOut ? 'กำลังดำเนินการ...' : 'ยืนยันคำสั่งซื้อ'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;