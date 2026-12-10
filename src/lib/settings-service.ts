import { unstable_noStore as noStore } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { DEFAULT_SITE_SETTINGS } from './default-settings';
import { DEFAULT_FAQS, SAMPLE_CAR_GROUPS, SAMPLE_TESTIMONIALS } from '../../prisma/seed-data';
import type { AllSiteSettings, VehicleCategoryType, GroupStatusType } from './types';

function deepMerge<T extends Record<string, unknown>>(base: T, override: unknown): T {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  const result: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object') {
      result[k] = deepMerge(base[k] as Record<string, unknown>, v);
    } else if (v !== undefined) {
      result[k] = v;
    }
  }
  return result as T;
}

export async function getSiteSettings(): Promise<AllSiteSettings> {
  noStore();
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      office: deepMerge(DEFAULT_SITE_SETTINGS.office as unknown as Record<string, unknown>, map.get('office')) as unknown as AllSiteSettings['office'],
      hero: deepMerge(DEFAULT_SITE_SETTINGS.hero as unknown as Record<string, unknown>, map.get('hero')) as unknown as AllSiteSettings['hero'],
      banners: deepMerge(DEFAULT_SITE_SETTINGS.banners as unknown as Record<string, unknown>, map.get('banners')) as unknown as AllSiteSettings['banners'],
      seo: deepMerge(DEFAULT_SITE_SETTINGS.seo as unknown as Record<string, unknown>, map.get('seo')) as unknown as AllSiteSettings['seo'],
      policies: deepMerge(DEFAULT_SITE_SETTINGS.policies as unknown as Record<string, unknown>, map.get('policies')) as unknown as AllSiteSettings['policies'],
      home_sections: deepMerge(DEFAULT_SITE_SETTINGS.home_sections as unknown as Record<string, unknown>, map.get('home_sections')) as unknown as AllSiteSettings['home_sections'],
    };
  } catch {
    // Graceful fallback during build-time or before DB migration/seed
    return DEFAULT_SITE_SETTINGS;
  }
}

export interface PublicGroupQuery {
  page?: number;
  pageSize?: number;
  category?: string;
  fuel?: string;
  budgetMax?: number;
  transmission?: string;
  status?: string;
  city?: string;
  q?: string;
}

export async function getPublicGroups(query: PublicGroupQuery = {}) {
  noStore();
  const page = Math.max(1, Number(query.page || 1));
  const pageSize = Math.min(24, Math.max(1, Number(query.pageSize || 6)));

  const where: Prisma.CarGroupWhereInput = {
    status: query.status && ['ACTIVE', 'COMING_SOON', 'CLOSED'].includes(query.status)
      ? (query.status as GroupStatusType)
      : { in: ['ACTIVE', 'COMING_SOON'] },
  };

  if (query.category && query.category !== 'ALL') {
    where.category = query.category as VehicleCategoryType;
  }
  if (query.fuel && query.fuel !== 'ALL') {
    where.fuelTypes = { has: query.fuel };
  }
  if (query.transmission && query.transmission !== 'ALL') {
    where.transmissions = { has: query.transmission };
  }
  if (query.city && query.city !== 'ALL') {
    where.city = { equals: query.city, mode: 'insensitive' };
  }
  if (query.budgetMax && query.budgetMax > 0) {
    where.priceRangeMin = { lte: query.budgetMax };
  }
  if (query.q && query.q.trim()) {
    const term = query.q.trim();
    where.OR = [
      { brand: { contains: term, mode: 'insensitive' } },
      { modelName: { contains: term, mode: 'insensitive' } },
      { city: { contains: term, mode: 'insensitive' } },
    ];
  }

  try {
    const [total, items] = await Promise.all([
      prisma.carGroup.count({ where }),
      prisma.carGroup.findMany({
        where,
        orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          _count: {
            select: { interests: true },
          },
        },
      }),
    ]);

    return {
      items: items.map((g) => ({
        ...g,
        interestCount: g.showInterestCount ? g._count.interests : null,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      isFallback: false,
    };
  } catch {
    const filtered = SAMPLE_CAR_GROUPS.filter((g) => (g.status as string) !== 'CLOSED');
    return {
      items: filtered.slice((page - 1) * pageSize, page * pageSize).map((g, idx) => ({
        ...g,
        id: `sample-${idx + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        interestCount: null,
      })),
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      isFallback: true,
    };
  }
}

export async function getFeaturedGroups() {
  noStore();
  try {
    const items = await prisma.carGroup.findMany({
      where: { status: { in: ['ACTIVE', 'COMING_SOON'] }, isFeatured: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 4,
      include: { _count: { select: { interests: true } } },
    });
    return items.map((g) => ({
      ...g,
      interestCount: g.showInterestCount ? g._count.interests : null,
    }));
  } catch {
    return SAMPLE_CAR_GROUPS.filter((g) => g.isFeatured)
      .slice(0, 4)
      .map((g, idx) => ({
        ...g,
        id: `sample-${idx + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        interestCount: null,
      }));
  }
}

export async function getGroupBySlug(slug: string) {
  noStore();
  try {
    const group = await prisma.carGroup.findUnique({
      where: { slug },
      include: { _count: { select: { interests: true } } },
    });
    if (!group || group.status === 'DRAFT') return null;
    return {
      ...group,
      interestCount: group.showInterestCount ? group._count.interests : null,
    };
  } catch {
    const found = SAMPLE_CAR_GROUPS.find((g) => g.slug === slug);
    if (!found) return null;
    return {
      ...found,
      id: `sample-${slug}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      interestCount: null,
    };
  }
}

export async function getPublishedFaqs(homeOnly = false) {
  noStore();
  try {
    return await prisma.faqItem.findMany({
      where: {
        isPublished: true,
        ...(homeOnly ? { showOnHome: true } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  } catch {
    const list = homeOnly ? DEFAULT_FAQS.filter((f) => f.showOnHome) : DEFAULT_FAQS;
    return list.map((f, i) => ({
      ...f,
      id: `faq-${i + 1}`,
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
}

export async function getPublishedTestimonials() {
  noStore();
  try {
    return await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      take: 6,
    });
  } catch {
    return SAMPLE_TESTIMONIALS.map((t, i) => ({
      ...t,
      id: `testimonial-${i + 1}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
}
