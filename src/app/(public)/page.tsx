import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  Ban,
  Building2,
  CarFront,
  CheckCircle2,
  Handshake,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  getFeaturedGroups,
  getPublishedFaqs,
  getPublishedTestimonials,
  getSiteSettings,
} from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import { CarGroupCard } from '@/components/CarGroupCard';
import { FaqAccordion } from '@/components/FaqAccordion';
import { AnimatedCounter, ScrollReveal } from '@/components/MotionPrimitives';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const locale = (await getLocale()) as AppLocale;
  const tHome = await getTranslations('home');
  const tCommon = await getTranslations('common');
  const tBrand = await getTranslations('brand');

  const [settings, featuredGroups, homeFaqs, testimonials] = await Promise.all([
    getSiteSettings(),
    getFeaturedGroups(),
    getPublishedFaqs(true),
    getPublishedTestimonials(),
  ]);

  const heroHeadline = pickLocalized(settings.hero.headline, locale);
  const heroSubheading = pickLocalized(settings.hero.subheading, locale);
  const heroPrimaryCta = pickLocalized(settings.hero.primaryCta, locale);
  const heroSecondaryCta = pickLocalized(settings.hero.secondaryCta, locale);
  const heroDisclaimer = pickLocalized(settings.hero.disclaimerLine, locale);
  const heroBadge = pickLocalized(settings.hero.badgeText, locale);

  const steps = [
    { icon: CarFront, title: tHome('step1Title'), desc: tHome('step1Desc') },
    { icon: Users, title: tHome('step2Title'), desc: tHome('step2Desc') },
    { icon: Building2, title: tHome('step3Title'), desc: tHome('step3Desc') },
    { icon: Handshake, title: tHome('step4Title'), desc: tHome('step4Desc') },
    { icon: CheckCircle2, title: tHome('step5Title'), desc: tHome('step5Desc') },
  ];

  const whyCards = [
    { icon: Users, title: tHome('why1Title'), desc: tHome('why1Desc') },
    { icon: CheckCircle2, title: tHome('why2Title'), desc: tHome('why2Desc') },
    { icon: Lock, title: tHome('why3Title'), desc: tHome('why3Desc') },
    { icon: ShieldCheck, title: tHome('why4Title'), desc: tHome('why4Desc') },
  ];

  const trustPoints = [
    { icon: ShieldCheck, title: tHome('trustPoint1Title'), desc: tHome('trustPoint1Desc') },
    { icon: CheckCircle2, title: tHome('trustPoint2Title'), desc: tHome('trustPoint2Desc') },
    { icon: Ban, title: tHome('trustPoint3Title'), desc: tHome('trustPoint3Desc') },
  ];

  const faqItems = homeFaqs.map((f) => ({
    id: f.id,
    question: pickLocalized(f.question, locale),
    answer: pickLocalized(f.answer, locale),
  }));

  return (
    <div>
      {/* 1. HERO SECTION (Dark Charcoal) */}
      <section className="relative overflow-hidden bg-[#1F2124] text-[#F7F7F5] py-16 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#E10600]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#FF7A00]/12 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3A4148]/80 border border-[#E6E8EA]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FF7A00]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{heroBadge}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              {heroHeadline}
            </h1>

            <p className="text-lg sm:text-xl text-[#E6E8EA]/90 max-w-2xl leading-relaxed">
              {heroSubheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/join"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E10600] hover:bg-[#c20500] text-white font-bold text-base px-7 py-3.5 shadow-lg shadow-[#E10600]/25 transition-all hover:-translate-y-0.5"
              >
                <span>{heroPrimaryCta}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3A4148] hover:bg-[#49525b] border border-[#E6E8EA]/20 text-white font-bold text-base px-7 py-3.5 transition-colors"
              >
                {heroSecondaryCta}
              </Link>
            </div>

            <p className="text-sm text-[#E6E8EA]/75 pt-1">{heroDisclaimer}</p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#272A2E] border border-[#3A4148] p-6 sm:p-7 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#3A4148] pb-4">
                <img src="/brand/logo-mark.svg" alt="Deal4Wheels emblem" className="w-12 h-12" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                  {tBrand('secondaryTagline')}
                </span>
              </div>
              <ul className="space-y-3.5 text-sm text-[#E6E8EA]">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tCommon('zeroFee')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tCommon('directDealer')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tCommon('privacyProtected')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tCommon('noObligation')}</span>
                </li>
              </ul>
              <Link
                href="/groups"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F7F7F5] hover:bg-white text-[#1F2124] font-bold text-sm py-3 px-4 transition-colors"
              >
                {tCommon('viewAllGroups')}
                <ArrowRight className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (Light Off-White) */}
      <section className="py-16 sm:py-20 bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-3xl mb-12 space-y-3">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#1F2124]">
              {tHome('howItWorksTitle')}
            </h2>
            <p className="text-base text-[#3A4148] leading-relaxed">
              {tHome('howItWorksSubtitle')}
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.title} delay={index * 0.05}>
                  <div className="h-full rounded-2xl bg-white border border-[#E6E8EA] p-5 flex flex-col gap-3 shadow-sm hover:border-[#FF7A00]/50 transition-colors">
                    <div className="w-11 h-11 rounded-xl bg-[#1F2124] text-[#FF7A00] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[#1F2124]">{step.title}</h3>
                    <p className="text-sm text-[#3A4148] leading-relaxed">{step.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WHY DEAL4WHEELS (Dark Gunmetal) */}
      <section className="py-16 sm:py-20 bg-[#3A4148] text-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
                {pickLocalized(settings.home_sections.whyTitle, locale)}
              </h2>
              <p className="text-base text-[#E6E8EA]/90">
                {pickLocalized(settings.home_sections.whySubtitle, locale)}
              </p>
            </div>

            {settings.home_sections.showAnimatedCounters && (
              <div className="grid grid-cols-3 gap-4 sm:gap-6 bg-[#1F2124]/60 border border-white/10 rounded-2xl p-4 sm:px-6">
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#FF7A00]">
                    <AnimatedCounter target={6} />
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#E6E8EA]/80 mt-1">{tHome('stat1Label')}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">
                    <AnimatedCounter target={0} prefix="₹" />
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#E6E8EA]/80 mt-1">{tHome('stat2Label')}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#FF7A00]">
                    <AnimatedCounter target={3} />
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#E6E8EA]/80 mt-1">{tHome('stat3Label')}</div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <ScrollReveal key={card.title} delay={i * 0.05}>
                  <div className="h-full rounded-2xl bg-[#1F2124] border border-white/10 p-6 space-y-3">
                    <Icon className="w-7 h-7 text-[#FF7A00]" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-white">{card.title}</h3>
                    <p className="text-sm text-[#E6E8EA]/80 leading-relaxed">{card.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. POPULAR CAR GROUPS (Light Off-White) */}
      <section className="py-16 sm:py-20 bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#1F2124]">
                {tHome('popularGroupsTitle')}
              </h2>
              <p className="text-base text-[#3A4148]">{tHome('popularGroupsSubtitle')}</p>
            </div>
            <Link
              href="/groups"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#E10600] hover:underline shrink-0"
            >
              <span>{tCommon('viewAllGroups')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGroups.map((group) => (
              <CarGroupCard key={group.id} group={group} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRUST SECTION (Dark Charcoal) */}
      <section className="py-16 sm:py-20 bg-[#1F2124] text-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              {pickLocalized(settings.home_sections.trustTitle, locale)}
            </h2>
            <p className="text-base text-[#E6E8EA]/85">
              {pickLocalized(settings.home_sections.trustSubtitle, locale)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trustPoints.map((tp) => {
              const Icon = tp.icon;
              return (
                <div
                  key={tp.title}
                  className="rounded-2xl bg-[#272A2E] border border-[#3A4148] p-6 space-y-3"
                >
                  <Icon className="w-7 h-7 text-[#E10600]" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-white">{tp.title}</h3>
                  <p className="text-sm text-[#E6E8EA]/80 leading-relaxed">{tp.desc}</p>
                </div>
              );
            })}
          </div>

          {settings.home_sections.showTestimonials && testimonials.length > 0 && (
            <div className="pt-8 border-t border-[#3A4148] space-y-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">{tHome('testimonialsTitle')}</h3>
                <p className="text-sm text-[#E6E8EA]/75 mt-1">{tHome('testimonialsSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#3A4148]/40 border border-white/10 p-5 space-y-3"
                  >
                    {item.isSample && (
                      <span className="inline-block rounded-full bg-[#FF7A00]/20 text-[#FF7A00] text-[10px] font-bold px-2 py-0.5 uppercase tracking-wide">
                        {tCommon('sampleBadge')}
                      </span>
                    )}
                    <p className="text-sm text-[#E6E8EA] leading-relaxed">
                      &ldquo;{pickLocalized(item.quote, locale)}&rdquo;
                    </p>
                    <div className="text-xs text-[#E6E8EA]/75 font-semibold">
                      {item.authorName} • {item.city} ({item.vehicleInfo})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. FAQ PREVIEW (Light Off-White) */}
      <section className="py-16 sm:py-20 bg-[#F7F7F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#1F2124]">
              {tHome('faqPreviewTitle')}
            </h2>
            <p className="text-base text-[#3A4148]">{tHome('faqPreviewSubtitle')}</p>
          </div>

          <FaqAccordion items={faqItems} />

          <div className="text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 rounded-xl border border-[#3A4148]/30 bg-white hover:bg-[#E6E8EA]/40 px-6 py-3 text-sm font-bold text-[#1F2124] transition-colors"
            >
              <span>{tCommon('viewAllFaqs')}</span>
              <ArrowRight className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FINAL CTA */}
      <section className="py-14 sm:py-18 bg-[#E10600] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {pickLocalized(settings.home_sections.finalCtaTitle, locale)}
            </h2>
            <p className="text-sm sm:text-base text-white/90">
              {pickLocalized(settings.home_sections.finalCtaSubtitle, locale)}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/join"
              className="rounded-xl bg-[#1F2124] hover:bg-black text-white font-bold text-sm sm:text-base px-6 py-3.5 shadow-md transition-colors"
            >
              {tCommon('joinGroup')}
            </Link>
            <Link
              href="/groups"
              className="rounded-xl bg-white hover:bg-[#F7F7F5] text-[#1F2124] font-bold text-sm sm:text-base px-6 py-3.5 transition-colors"
            >
              {tCommon('viewAllGroups')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
