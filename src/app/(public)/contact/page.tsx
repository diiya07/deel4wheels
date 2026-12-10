import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getSiteSettings } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import { ContactForm } from '@/components/forms/ContactForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('contactPage');
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('contactPage');
  const tCommon = await getTranslations('common');
  const settings = await getSiteSettings();
  const office = settings.office;

  const telHref = `tel:${office.phone.replace(/[^+\d]/g, '')}`;
  const waHref = `https://wa.me/${office.whatsapp.replace(/\D/g, '')}`;
  const mailHref = `mailto:${office.email}`;

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('title')}</h1>
          <p className="text-base sm:text-lg text-[#E6E8EA]/85 max-w-2xl">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#1F2124]">{t('officeDetailsTitle')}</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E10600] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-[#1F2124]">{t('addressLabel')}</div>
                    <div className="text-[#3A4148]">{pickLocalized(office.address, locale)}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E10600] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-[#1F2124]">{t('phoneLabel')}</div>
                    <a href={telHref} className="text-[#3A4148] hover:text-[#E10600] font-semibold">
                      {office.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-[#1F2124]">{t('whatsappLabel')}</div>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#3A4148] hover:text-[#E10600] font-semibold"
                    >
                      {office.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#E10600] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-[#1F2124]">{t('emailLabel')}</div>
                    <a href={mailHref} className="text-[#3A4148] hover:text-[#E10600] font-semibold break-all">
                      {office.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-[#1F2124]">{t('timingsLabel')}</div>
                    <div className="text-[#3A4148]">{pickLocalized(office.timings, locale)}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1F2124] text-white text-xs font-bold py-2.5 px-3"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FF7A00]" aria-hidden="true" />
                  <span>{tCommon('callNow')}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold py-2.5 px-3"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tCommon('whatsappUs')}</span>
                </a>
                <a
                  href={mailHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3A4148]/25 text-[#1F2124] text-xs font-bold py-2.5 px-3"
                >
                  <Mail className="w-3.5 h-3.5 text-[#E10600]" aria-hidden="true" />
                  <span>{tCommon('emailUs')}</span>
                </a>
              </div>
            </div>

            {office.mapEmbedUrl && (
              <div className="rounded-2xl bg-white border border-[#E6E8EA] overflow-hidden shadow-sm">
                <div className="px-5 py-3 border-b border-[#E6E8EA] text-sm font-bold text-[#1F2124]">
                  {t('mapTitle')}
                </div>
                <iframe
                  title={t('mapTitle')}
                  src={office.mapEmbedUrl}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 sm:p-8 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-extrabold text-[#1F2124]">{t('formTitle')}</h2>
                <p className="text-sm text-[#3A4148]">{t('formSubtitle')}</p>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
