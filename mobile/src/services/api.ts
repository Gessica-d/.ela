import axios from 'axios';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.0.36:3000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
});