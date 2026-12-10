import { NextResponse } from 'next/server';
import { z } from 'zod';
import { LOCALE_COOKIE_NAME } from '@/i18n/request';
import { LOCALES } from '@/lib/types';

const bodySchema = z.object({
  locale: z.enum(LOCALES),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid locale' }, { status: 400 });
    }

    const res = NextResponse.json({ ok: true, locale: parsed.data.locale });
    res.cookies.set(LOCALE_COOKIE_NAME, parsed.data.locale, {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
