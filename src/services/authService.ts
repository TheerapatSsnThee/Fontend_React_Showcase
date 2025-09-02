import api from './api';
import { User } from '../types';

export interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export const registerUser = (data: RegisterData) => {
  return api.post<User>('/auth/register', data);
};