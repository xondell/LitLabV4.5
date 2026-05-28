'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

export default function SearchBar({ placeholder, className = '' }: SearchBarProps) {
  const t = useTranslations('header');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get('q');
    if (query) {
      router.push(`/catalog?search=${encodeURIComponent(query as string)}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className={`relative group ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg
          className="h-4 w-4 text-gray-400 group-focus-within:text-black transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
      <input
        type="text"
        name="q"
        className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-black placeholder-gray-400 outline-none focus:border-black transition-all"
        placeholder={placeholder || t('search')}
        aria-label="Search"
      />
    </form>
  );
}
