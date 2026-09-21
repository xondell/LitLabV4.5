import { Platform } from 'react-native';

const localUrl = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || localUrl).replace(/\/$/, '');

export const api = {
  async getLatestBooks(limit: number = 4) {
    const res = await fetch(`${BASE_URL}/api/mobile/books?latest=true&limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch latest books');
    return res.json();
  },

  async getBooks(search?: string) {
    const url = search 
      ? `${BASE_URL}/api/mobile/books?search=${encodeURIComponent(search)}`
      : `${BASE_URL}/api/mobile/books`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch catalog');
    return res.json();
  },

  async getBookById(id: string) {
    const res = await fetch(`${BASE_URL}/api/mobile/book/${id}`);
    if (!res.ok) throw new Error('Failed to fetch book details');
    return res.json();
  }
};
