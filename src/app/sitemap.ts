import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'https://deal4wheels.in';

  const staticRoutes = [
    '',
    '/how-it-works',
    '/groups',
    '/join',
    '/about',
    '/contact',
    '/faq',
    '/privacy',
    '/terms',
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  try {
    const groups = await prisma.carGroup.findMany({
      where: { status: { in: ['ACTIVE', 'COMING_SOON'] } },
      select: { slug: true, updatedAt: true },
    });

    const groupRoutes = groups.map((g) => ({
      url: `${baseUrl}/groups/${g.slug}`,
      lastModified: g.updatedAt,
      changeFrequency: 'daily' as const,
      priority: 0.9,
    }));

    return [...staticRoutes, ...groupRoutes];
  } catch {
    return staticRoutes;
  }
}
