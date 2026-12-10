'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, Phone, X, ArrowRight } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { pickLocalized, type AppLocale, type BannerSettings, type OfficeSettings } from '@/lib/types';

export function PublicHeader({
  office,
  banner,
}: {
  office: OfficeSettings;
  banner: BannerSettings;
}) {
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: '/', label: tNav('home') },
    { href: '/how-it-works', label: tNav('howItWorks') },
    { href: '/groups', label: tNav('groups') },
    { href: '/about', label: tNav('about') },
    { href: '/faq', label: tNav('faq') },
    { href: '/contact', label: tNav('contact') },
  ];

  const telHref = `tel:${office.phone.replace(/[^+\d]/g, '')}`;
  const bannerText = banner.enabled ? pickLocalized(banner.text, locale) : '';
  const bannerLabel = banner.enabled ? pickLocalized(banner.linkLabel, locale) : '';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#E10600] focus:text-white focus:px-4 focus:py-2 focus:rounded-md"
      >
        {tNav('skipToContent')}
      </a>

      {banner.enabled && bannerText && (
        <div className="bg-[#1F2124] text-[#F7F7F5] border-b border-[#3A4148] text-xs sm:text-sm py-2 px-4 text-center">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{bannerText}</span>
            {banner.linkHref && bannerLabel && (
              <Link
                href={banner.linkHref}
                className="inline-flex items-center gap-1 font-semibold text-[#FF7A00] hover:underline"
              >
                {bannerLabel}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      <header
        className={`sticky top-0 z-50 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#E6E8EA] shadow-sm'
            : 'bg-[#F7F7F5]/95 backdrop-blur-sm border-[#E6E8EA]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0 focus:outline-none">
            <img
              src="/brand/logo-wordmark-light.svg"
              alt="Deal4Wheels"
              className="h-9 sm:h-11 w-auto"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Main navigation">
            {navLinks.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#E10600]' : 'text-[#3A4148] hover:text-[#1F2124]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <LanguageSwitcher variant="light" />
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F2124] hover:text-[#E10600] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
              <span>{office.phone}</span>
            </a>
            <Link
              href="/join"
              className="inline-flex items-center justify-center rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold px-4 py-2.5 shadow-sm transition-colors whitespace-nowrap"
            >
              {tCommon('joinGroup')}
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/join"
              className="inline-flex items-center justify-center rounded-lg bg-[#E10600] text-white text-xs sm:text-sm font-bold px-3 py-2 whitespace-nowrap"
            >
              {tCommon('joinGroup')}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? tNav('closeMenu') : tNav('openMenu')}
              className="p-2 rounded-lg border border-[#E6E8EA] bg-white text-[#1F2124] cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-[#E6E8EA] bg-white px-4 py-4 space-y-4 shadow-lg">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E8EA]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3A4148]">
                {tNav('language')}
              </span>
              <LanguageSwitcher variant="light" />
            </div>

            <nav className="grid grid-cols-1 gap-1" aria-label="Mobile navigation">
              {navLinks.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      active
                        ? 'bg-[#E10600]/10 text-[#E10600]'
                        : 'text-[#1F2124] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#E6E8EA] flex flex-col gap-2.5">
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3A4148]/25 py-2.5 px-4 text-sm font-semibold text-[#1F2124]"
              >
                <Phone className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
                {office.phone}
              </a>
              <Link
                href="/join"
                className="inline-flex items-center justify-center rounded-lg bg-[#E10600] text-white text-sm font-bold py-2.5 px-4"
              >
                {tCommon('joinGroup')}
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
