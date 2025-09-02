// src/pages/admin/UserManagementPage.tsx

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchAdminUsers, updateUserRole } from '../../store/userSlice';
import { User, UserRole } from '../../types';

const UserManagementPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { users, status, error } = useSelector(
    (state: RootState) => state.adminUsers,
  );

  useEffect(() => {
    // ดึงข้อมูลผู้ใช้เมื่อ Component โหลดครั้งแรก
    if (status === 'idle') {
      dispatch(fetchAdminUsers());
    }
  }, [status, dispatch]);

  const handleRoleChange = (userId: number, newRole: UserRole) => {
    if (window.confirm(`ต้องการเปลี่ยน Role ของผู้ใช้ #${userId} เป็น ${newRole} หรือไม่?`)) {
      dispatch(updateUserRole({ userId, role: newRole }));
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return 'bg-red-500 text-white';
      case UserRole.STAFF:
        return 'bg-yellow-500 text-white';
      case UserRole.USER:
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">จัดการผู้ใช้งาน</h1>

      {status === 'loading' && <div className="text-center">กำลังโหลด...</div>}
      {status === 'failed' && (
        <div className="text-center text-red-600">เกิดข้อผิดพลาด: {error}</div>
      )}

      {status === 'succeeded' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ชื่อ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user: User) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{`${user.first_name} ${user.last_name}`}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <select
                      onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                      value={user.role}
                      className="px-2 py-1 border rounded-md text-gray-700"
                    >
                      {Object.values(UserRole).map(role => (
                        <option key={role} value={role}>{role.toUpperCase()}</option>
                      ))}
                    </select>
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

export default UserManagementPage;