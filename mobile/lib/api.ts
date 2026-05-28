// Connect to local nextjs backend
// For Android emulator it should be 10.0.2.2. For iOS simulator it can be localhost.
import { Platform } from 'react-native';

const BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

export const api = {
  async getLatestBooks(limit: number = 4) {
    // Next.js app doesn't have a specific API for getting books yet, 
    // it fetches them via server actions in the web app.
    // Wait, let's check if the web app exposes an API route for this.
    // Since it doesn't currently, we will likely need to add API routes to the Next.js app 
    // or we can use the same SQLite DB file since this is a local app.
    // However, the cleanest way is adding a simple endpoint to the Next.js app.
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
