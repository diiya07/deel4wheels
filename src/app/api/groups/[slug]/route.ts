import { NextResponse } from 'next/server';
import { getGroupBySlug } from '@/lib/settings-service';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const group = await getGroupBySlug(slug);
  if (!group) {
    return NextResponse.json({ error: 'Car group not found' }, { status: 404 });
  }
  return NextResponse.json({ group });
}
