// src/store/categorySlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Category } from '../types';
import { AxiosError } from 'axios';

// ... (Type Guards เดิม) ...
function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}
interface ApiError {
  message: string;
}
function isApiError(data: unknown): data is ApiError {
  return typeof data === 'object' && data !== null && 'message' in data && typeof (data as ApiError).message === 'string';
}

interface CategoryState {
  categories: Category[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CategoryState = {
  categories: [],
  status: 'idle',
  error: null,
};

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: string }>(
  'categories/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue('An unexpected error occurred while fetching categories.');
    }
  }
);

// 🔥 --- เพิ่มส่วนนี้ --- 🔥
export const createCategory = createAsyncThunk<Category, { name: string }, { rejectValue: string }>(
  'categories/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data;
    } catch (error: unknown) {
        if (isAxiosError(error) && error.response?.data && isApiError(error.response.data)) {
            return rejectWithValue(error.response.data.message);
        }
        return rejectWithValue('Failed to create category.');
    }
  }
);
// 🔥 --- สิ้นสุดส่วนที่เพิ่ม --- 🔥

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Categories
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCategories.fulfilled, (state, action: PayloadAction<Category[]>) => {
        state.status = 'succeeded';
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // 🔥 --- เพิ่มส่วนนี้ --- 🔥
      // Create Category
      .addCase(createCategory.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(createCategory.fulfilled, (state, action: PayloadAction<Category>) => {
        state.status = 'succeeded';
        state.categories.push(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
      // 🔥 --- สิ้นสุดส่วนที่เพิ่ม --- 🔥
  },
});

export default categorySlice.reducer;
