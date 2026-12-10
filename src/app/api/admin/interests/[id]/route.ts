import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { enquiryUpdateSchema } from '@/lib/validators';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin('interests:write');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const updated = await prisma.groupInterest.update({
    where: { id },
    data: {
      status: parsed.data.status,
      internalNotes: parsed.data.internalNotes ?? null,
    },
  });

  return NextResponse.json({ item: updated });
}
