import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { User, Order } from '../types';
import api from '../services/api';
import { updateUserProfile } from '../store/authSlice';
import { toast } from 'react-toastify';

// --- User Profile Section Component ---
const UserProfileSection = ({ user }: { user: User }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { status } = useSelector((state: RootState) => state.auth);

    const [formData, setFormData] = useState({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone_number: user.phone_number || '',
        address: user.address || '',
    });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        setFormData({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            phone_number: user.phone_number || '',
            address: user.address || '',
        });
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 10) {
            setFormData({ ...formData, phone_number: value });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const result = await dispatch(updateUserProfile(formData));
        if (updateUserProfile.fulfilled.match(result)) {
            toast.success('อัปเดตข้อมูลสำเร็จ!');
            setIsEditing(false);
        } else {
            toast.error('เกิดข้อผิดพลาดในการอัปเดตข้อมูล');
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">ข้อมูลส่วนตัว</h2>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">ชื่อจริง</label>
                        <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">นามสกุล</label>
                        <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">อีเมล</label>
                        <input type="email" value={user.email} disabled className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">เบอร์โทรศัพท์</label>
                        <input 
                            type="tel"
                            name="phone_number" 
                            value={formData.phone_number} 
                            onChange={handlePhoneChange}
                            maxLength={10}
                            disabled={!isEditing} 
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" 
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">ที่อยู่</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} disabled={!isEditing} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-100"></textarea>
                    </div>
                </div>
                <div className="mt-4 text-right">
                    {isEditing ? (
                        <>
                            <button type="button" onClick={() => setIsEditing(false)} className="mr-2 bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">ยกเลิก</button>
                            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700" disabled={status === 'loading'}>
                                {status === 'loading' ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                            </button>
                        </>
                    ) : (
                        <button type="button" onClick={() => setIsEditing(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">แก้ไขข้อมูล</button>
                    )}
                </div>
            </form>
        </div>
    );
};

// --- Order History Section Component ---
const OrderHistorySection = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    useEffect(() => {
        api.get<Order[]>('/orders').then(response => setOrders(response.data));
    }, []);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
            <h2 className="text-2xl font-bold mb-4">ประวัติการสั่งซื้อ</h2>
            <div className="space-y-4">
                {orders.length > 0 ? orders.map(order => (
                    <div key={order.id} className="border p-4 rounded-md hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-lg">Order ID: #{order.id}</p>
                                <p className="text-sm text-gray-500">วันที่: {new Date(order.created_at).toLocaleDateString()}</p>
                            </div>
                            <p className="text-lg font-bold">฿{Number(order.total_amount).toFixed(2)}</p>
                        </div>
                        <p className="mt-2"><strong>สถานะ:</strong> <span className="font-semibold">{order.status}</span></p>
                    </div>
                )) : <p>ยังไม่มีประวัติการสั่งซื้อ</p>}
            </div>
        </div>
    );
}

// --- Main Profile Page Component ---
const ProfilePage: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    
    if (!user) {
        return <div className="p-8 text-center">กำลังโหลดข้อมูลผู้ใช้...</div>;
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <UserProfileSection user={user} />
            <OrderHistorySection />
        </div>
    );
};

export default ProfilePage;