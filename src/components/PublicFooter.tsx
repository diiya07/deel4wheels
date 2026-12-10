import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { pickLocalized, type AppLocale, type OfficeSettings } from '@/lib/types';

export async function PublicFooter({ office }: { office: OfficeSettings }) {
  const locale = (await getLocale()) as AppLocale;
  const tNav = await getTranslations('nav');
  const tFooter = await getTranslations('footer');
  const tBrand = await getTranslations('brand');

  const telHref = `tel:${office.phone.replace(/[^+\d]/g, '')}`;
  const address = pickLocalized(office.address, locale);
  const timings = pickLocalized(office.timings, locale);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1F2124] text-[#E6E8EA] border-t border-[#3A4148]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <img
              src="/brand/logo-wordmark-dark.svg"
              alt="Deal4Wheels"
              className="h-10 w-auto"
            />
            <p className="text-sm text-[#E6E8EA]/80 leading-relaxed">
              {tFooter('aboutBlurb')}
            </p>
            <p className="text-xs font-semibold tracking-wide text-[#FF7A00]">
              {tBrand('primaryTagline')} • {tBrand('secondaryTagline')}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              {tFooter('quickLinks')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-[#FF7A00] transition-colors">{tNav('home')}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#FF7A00] transition-colors">{tNav('howItWorks')}</Link></li>
              <li><Link href="/groups" className="hover:text-[#FF7A00] transition-colors">{tNav('groups')}</Link></li>
              <li><Link href="/join" className="hover:text-[#FF7A00] transition-colors">{tNav('join')}</Link></li>
              <li><Link href="/about" className="hover:text-[#FF7A00] transition-colors">{tNav('about')}</Link></li>
              <li><Link href="/faq" className="hover:text-[#FF7A00] transition-colors">{tNav('faq')}</Link></li>
              <li><Link href="/contact" className="hover:text-[#FF7A00] transition-colors">{tNav('contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              {tFooter('legalLinks')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/privacy" className="hover:text-[#FF7A00] transition-colors">{tNav('privacy')}</Link></li>
              <li><Link href="/terms" className="hover:text-[#FF7A00] transition-colors">{tNav('terms')}</Link></li>
              <li><Link href="/admin/login" className="text-[#E6E8EA]/60 hover:text-[#FF7A00] transition-colors">{tNav('admin')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              {tFooter('officeContact')}
            </h3>
            <ul className="space-y-3 text-sm text-[#E6E8EA]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FF7A00] shrink-0" aria-hidden="true" />
                <a href={telHref} className="hover:text-white">{office.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF7A00] shrink-0" aria-hidden="true" />
                <a href={`mailto:${office.email}`} className="hover:text-white break-all">{office.email}</a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{timings}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#3A4148] space-y-3">
          <p className="text-xs text-[#E6E8EA]/75 leading-relaxed">
            {tFooter('disclaimer')}
          </p>
          <p className="text-xs text-[#E6E8EA]/60">
            {tFooter('copyright', { year })}
          </p>
        </div>
      </div>
    </footer>
  );
}
