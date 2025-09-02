// src/store/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { User, LoginData, RegisterData } from '../types';
import { AxiosError } from 'axios';

// --- เพิ่ม: สร้าง Type สำหรับข้อมูลที่จะอัปเดต Profile ---
interface UpdateProfileData {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  address?: string;
}

// กำหนด Type ของข้อมูลที่คาดว่าจะได้รับเมื่อ Login สำเร็จ
interface LoginResponse {
  access_token: string;
  user: User;
}

// กำหนด Type ของ AuthState ที่ชัดเจน
interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  user: User | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const token = localStorage.getItem('token');
const userString = localStorage.getItem('user');

const initialState: AuthState = {
  token: token,
  isAuthenticated: !!token,
  user: userString && userString !== 'undefined' ? JSON.parse(userString) : null,
  status: 'idle',
  error: null,
};

function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}
interface ApiError {
  message: string;
}
function isApiError(data: unknown): data is ApiError {
  return typeof data === 'object' && data !== null && 'message' in data;
}

export const loginUser = createAsyncThunk<LoginResponse, LoginData, { rejectValue: string }>(
  'auth/loginUser',
  async (loginData, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/login', loginData);
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred.');
    }
  }
);

export const registerUser = createAsyncThunk<Omit<User, 'password_hash'>, RegisterData, { rejectValue: string }>(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred.');
    }
  }
);

// --- 🚀 เพิ่มส่วนนี้: Async Thunk สำหรับอัปเดต Profile ---
export const updateUserProfile = createAsyncThunk<User, UpdateProfileData, { rejectValue: string }>(
  'auth/updateUserProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await api.patch('/users/me', profileData);
      // อัปเดตข้อมูลใน localStorage ด้วย
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('Failed to update profile.');
    }
  }
);
// --- สิ้นสุดส่วนที่เพิ่ม ---

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.isAuthenticated = false;
      state.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
        state.status = 'succeeded';
        state.token = action.payload.access_token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // --- 🚀 เพิ่มส่วนนี้: Reducer สำหรับอัปเดต Profile ---
      .addCase(updateUserProfile.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.status = 'succeeded';
        state.user = action.payload; // อัปเดตข้อมูล user ใน state
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
      // --- สิ้นสุดส่วนที่เพิ่ม ---
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;