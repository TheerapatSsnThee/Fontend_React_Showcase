// src/store/userSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { User, UserRole } from '../types';
import { AxiosError } from 'axios';

// กำหนด Type ของสถานะ User สำหรับ Admin
interface AdminUserState {
  users: User[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AdminUserState = {
  users: [],
  status: 'idle',
  error: null,
};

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

// 🛠️ Async Thunk สำหรับดึงผู้ใช้ทั้งหมด (สำหรับ Admin)
export const fetchAdminUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'admin/fetchAdminUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/users');
      return response.data.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while fetching users.');
    }
  }
);

// 🛠️ Async Thunk สำหรับอัปเดต Role ของผู้ใช้
export const updateUserRole = createAsyncThunk<User, { userId: number; role: UserRole }, { rejectValue: string }>(
  'admin/updateUserRole',
  async ({ userId, role }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while updating user role.');
    }
  }
);

const userSlice = createSlice({
  name: 'adminUsers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // กรณี Fetch ผู้ใช้ทั้งหมด
      .addCase(fetchAdminUsers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.status = 'succeeded';
        state.users = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // กรณีอัปเดต Role
      .addCase(updateUserRole.fulfilled, (state, action: PayloadAction<User>) => {
        const index = state.users.findIndex(user => user.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload; // 🛠️ อัปเดตข้อมูลผู้ใช้ใน state
        }
      });
  },
});

export default userSlice.reducer;