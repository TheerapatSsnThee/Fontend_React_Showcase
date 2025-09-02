import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../services/api';
import { Product, Order, User, UpdateProductDto } from '../types';
import { AxiosError } from 'axios';

export interface SalesDataPoint {
  date: string;
  sales: number;
}

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  newUsers: number;
  recentOrders: Order[];
}

interface AdminState {
  stats: DashboardStats | null;
  salesData: SalesDataPoint[];
  products: Product[];
  orders: Order[];
  users: User[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  chartStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

interface ApiError {
    message: string;
}

const initialState: AdminState = {
  stats: null,
  salesData: [],
  products: [],
  orders: [],
  users: [],
  status: 'idle',
  chartStatus: 'idle',
  error: null,
};

export const fetchDashboardStats = createAsyncThunk<DashboardStats, { startDate?: string; endDate?: string } | void, { rejectValue: string }>(
  'admin/fetchDashboardStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/stats', { params: params || {} });
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<ApiError>;
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch dashboard stats.');
    }
  }
);

export const fetchSalesOverTime = createAsyncThunk<SalesDataPoint[], { startDate?: string; endDate?: string } | void, { rejectValue: string }>(
  'admin/fetchSalesOverTime',
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/sales-over-time', { params: params || {} });
      return response.data.map((item: any) => ({
        date: item.date,
        sales: parseFloat(item.sales)
      }));
    } catch (error: unknown) {
      const err = error as AxiosError<ApiError>;
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch sales data.');
    }
  }
);

export const fetchAdminProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'admin/fetchAdminProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/products');
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<ApiError>;
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch admin products.');
    }
  }
);

export const deleteAdminProduct = createAsyncThunk<number, number, { rejectValue: string }>(
  'admin/deleteAdminProduct',
  async (productId, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/products/${productId}`);
      return productId;
    } catch (error: unknown) {
      const err = error as AxiosError<ApiError>;
      return rejectWithValue(err.response?.data?.message || 'Failed to delete product.');
    }
  }
);

export const updateAdminProduct = createAsyncThunk<Product, { id: number; data: UpdateProductDto }, { rejectValue: string }>(
    'admin/updateAdminProduct',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await api.patch(`/admin/products/${id}`, data);
            return response.data;
        } catch (error: unknown) {
            const err = error as AxiosError<ApiError>;
            return rejectWithValue(err.response?.data?.message || 'Failed to update product.');
        }
    }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action: PayloadAction<DashboardStats>) => {
        state.status = 'succeeded';
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(fetchSalesOverTime.pending, (state) => {
        state.chartStatus = 'loading';
      })
      .addCase(fetchSalesOverTime.fulfilled, (state, action: PayloadAction<SalesDataPoint[]>) => {
        state.chartStatus = 'succeeded';
        state.salesData = action.payload;
      })
      .addCase(fetchSalesOverTime.rejected, (state, action) => {
        state.chartStatus = 'failed';
        state.error = action.payload as string;
        state.salesData = [];
      })
      .addCase(fetchAdminProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.status = 'succeeded';
        state.products = action.payload;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
        state.products = [];
      })
      .addCase(deleteAdminProduct.fulfilled, (state, action: PayloadAction<number>) => {
        state.status = 'succeeded';
        state.products = state.products.filter(p => p.id !== action.payload);
      })
      .addCase(deleteAdminProduct.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
        console.error("Failed to delete product:", action.payload);
      })
      .addCase(updateAdminProduct.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(updateAdminProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.status = 'succeeded';
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
            state.products[index] = action.payload;
        }
      })
      .addCase(updateAdminProduct.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export default adminSlice.reducer;