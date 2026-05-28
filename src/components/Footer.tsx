'use client';

import { Link } from '@/i18n/routing';
import LitLabLogo from './LitLabLogo';
import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('footer');
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <LitLabLogo size={32} showText={true} />
            <p className="mt-3 text-sm font-medium text-gray-500 max-w-xs">
              {t('tagline')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider mb-4 text-black">{t('quickLinks')}</h3>
            <nav className="flex flex-col gap-2" aria-label="Footer navigation">
              <Link href="/" className="text-sm font-semibold text-gray-600 hover:text-black transition-colors">
                Home
              </Link>
              <Link href="/catalog" className="text-sm font-semibold text-gray-600 hover:text-black transition-colors">
                Catalog
              </Link>
              <Link href="/dashboard" className="text-sm font-semibold text-gray-600 hover:text-black transition-colors">
                Dashboard
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider mb-4 text-black">{t('contact')}</h3>
            <div className="flex flex-col gap-2 text-sm font-semibold text-gray-600">
              <p>📧 contact@litlab.org</p>
              <p>📍 Centrul de Inovare Bibliotecară</p>
              <div className="flex gap-3 mt-2">
                <a
                  href="#"
                  className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center hover:bg-black hover:text-white hover:border-black transition-colors"
                  aria-label="Twitter"
                >
                  𝕏
                </a>
                <a
                  href="#"
                  className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center hover:bg-black hover:text-white hover:border-black transition-colors text-xs font-black"
                  aria-label="Instagram"
                >
                  IG
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs font-bold text-gray-400">
            {t('copyright', { year })}
          </p>
          <p className="text-xs font-medium text-gray-400">
            {t('tagline')}
          </p>
        </div>
      </div>
    </footer>
  );
}
