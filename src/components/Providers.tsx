'use client';

export default function Providers({ children }: { children: React.ReactNode }) {
  // SessionProvider removed - Supabase auth is handled via onAuthStateChange and server components
  return <>{children}</>;
}
