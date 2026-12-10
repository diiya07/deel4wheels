import { NextResponse } from 'next/server';
import { getPublicGroups } from '@/lib/settings-service';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await getPublicGroups({
    page: Number(searchParams.get('page') || 1),
    pageSize: Number(searchParams.get('pageSize') || 6),
    category: searchParams.get('category') || undefined,
    fuel: searchParams.get('fuel') || undefined,
    budgetMax: searchParams.get('budgetMax') ? Number(searchParams.get('budgetMax')) : undefined,
    transmission: searchParams.get('transmission') || undefined,
    status: searchParams.get('status') || undefined,
    city: searchParams.get('city') || undefined,
    q: searchParams.get('q') || undefined,
  });

  return NextResponse.json(result);
}
