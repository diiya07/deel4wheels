# Deal4Wheels - Agent Development Rules
Read and follow these rules before creating or modifying any code.

## Business rules
- Deal4Wheels is a car-buying group facilitation service. It is NOT a car dealer and does not sell vehicles.
- It does not provide insurance, finance, documentation, RTO, delivery, test-drive, inspection or after-sales services.
- The office owner negotiates with authorised dealers and hands over interested-buyer lists. Buyers purchase directly from the dealer.
- Buyers pay NO fee to join. Never add buyer payment features.
- Never promise guaranteed discounts, lowest price, delivery dates, stock or finance approval.
- Safe wording: "potential group benefit", "coordinated dealer offer", "no obligation to purchase", "you buy directly from the authorised dealer".

## Privacy rules
- No user-to-user messaging, communities, forums, comments, public profiles or member lists.
- Never expose another user's name, phone, email or any contact detail.
- Interested-buyer counts: anonymous aggregate only, shown only if enabled by admin.
- Never expose customer data through public APIs, public pages or client bundles.

## Group rules
- Group-based only. No one-to-one matching.
- Never show "offer after X buyers join", countdown timers, minimum-buyer thresholds or waiting messages.
- Neutral wording only: "Group interest is active", "Buyers are being coordinated", "Enquiries are open".
- No luxury brands or luxury categories. Allowed: hatchbacks, sedans, compact SUVs, mid-size SUVs, MPVs, electric vehicles.
- Do not market "Ahmedabad only". Keep city-aware data so more cities can be added.

## Multilingual rules
- Languages: English (default), Hindi, Gujarati. Use next-intl.
- Every public and admin string uses a translation key. No hardcoded text in components.
- NO silent fallback to another language. If a key is missing: in development show the key or a clear warning; before production every key must exist in en, hi and gu. Add a script/CI check that fails the build when keys differ between locale files.
- Language switcher in desktop header and mobile menu; persist choice in a cookie.
- Dynamic admin content (groups, FAQs, office details, policies, banners) supports all three languages.
- Use fonts that render Devanagari and Gujarati properly.

## UI/UX rules
- Mobile-first, with proper tablet, laptop and desktop layouts. No horizontal scroll.
- Sticky header, smooth scrolling, scroll-reveal animations, hover effects, smooth accordions.
- Never hijack native scroll. Respect prefers-reduced-motion.
- Accessible contrast, semantic HTML, alt text, keyboard navigation, visible form errors.
- Brand colours: charcoal #1F2124, gunmetal #3A4148, racing red #E10600, orange #FF7A00, off-white #F7F7F5, light grey #E6E8EA. Use red/orange sparingly for CTAs and highlights.
- No fake urgency, fake countdowns or intrusive pop-ups.
- Hero: primary CTA "Join a Group", secondary CTA "Contact Us". Group cards: "Join This Group".
- Floating WhatsApp and call buttons on all public pages.
- Logo and favicon are created in this project (SVG + PNG), steering-wheel/four-wheel badge, "4" highlighted.

## Admin rules
- Admin at /admin. Roles: SUPER_ADMIN, ADMIN, STAFF, enforced server-side on every page, action and API route.
- SUPER_ADMIN: everything including admin-user management, roles, audit logs. ADMIN: enquiries, groups, contacts, content, permitted settings. STAFF: limited operational access.
- No privilege escalation: nobody can change their own role.
- No public "Forgot Password" for admins. Only SUPER_ADMIN creates admins and issues a one-time temporary password (shown once, hashed in DB, must be changed at first login, old sessions invalidated).
- Admins can change their own password only with the current password.
- If reset-by-email is added later: single-use, short-lived, hashed tokens, session invalidation, rate limiting.
- Rate-limit login and sensitive endpoints. Write audit logs for admin creation, role change, password events, group deletion and critical settings changes.
- Office address, phone, email, WhatsApp, timings, map link and social links are editable in admin and reflect instantly on the public site.
- Server-side pagination on every public and admin list.

## Technical rules
- Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma or Drizzle, Zod, React Hook Form.
- Secrets only in environment variables. Never commit .env. Provide .env.example.
- Validate all input server-side. Honeypot + rate limiting on public forms.
- Google Maps: use a free embed link stored in settings. Do not add a paid Maps API.
- Domain is deal4wheels.in (bought on Hostinger). Hosting is undecided: keep the code deployment-agnostic and document options.
- Do not deploy. Ensure `build` passes before finishing any task.

## Future-development awareness
Keep the code ready for: more cities, dealer/partner records and handover tracking, enquiry assignment to staff, communication history, dealer offer records, campaign management, analytics, image uploads, bulk import/export, notification templates, finer permissions, more languages, SEO landing pages per model, blog content, CRM/WhatsApp/email integrations.
