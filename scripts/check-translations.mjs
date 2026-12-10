import fs from 'node:fs';
import path from 'node:path';

const LOCALES = ['en', 'hi', 'gu'];
const MESSAGES_DIR = path.join(process.cwd(), 'messages');

function flattenKeys(obj, prefix = '') {
  const keys = new Map();
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      for (const [childKey, childVal] of flattenKeys(v, fullKey)) {
        keys.set(childKey, childVal);
      }
    } else {
      keys.set(fullKey, v);
    }
  }
  return keys;
}

function main() {
  const loaded = {};
  for (const locale of LOCALES) {
    const filePath = path.join(MESSAGES_DIR, `${locale}.json`);
    if (!fs.existsSync(filePath)) {
      console.error(`[i18n:check] Missing locale file: ${filePath}`);
      process.exit(1);
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    try {
      loaded[locale] = flattenKeys(JSON.parse(raw));
    } catch (err) {
      console.error(`[i18n:check] Invalid JSON in ${filePath}:`, err.message);
      process.exit(1);
    }
  }

  const baseLocale = 'en';
  const baseKeys = loaded[baseLocale];
  let hasError = false;

  for (const locale of LOCALES) {
    const current = loaded[locale];

    // Check empty strings
    for (const [key, val] of current.entries()) {
      if (typeof val !== 'string' || val.trim().length === 0) {
        console.error(`[i18n:check] Empty or non-string value in "${locale}.json" at key: ${key}`);
        hasError = true;
      }
    }

    if (locale === baseLocale) continue;

    // Missing from target locale
    for (const key of baseKeys.keys()) {
      if (!current.has(key)) {
        console.error(`[i18n:check] Missing key in "${locale}.json" (present in "${baseLocale}.json"): ${key}`);
        hasError = true;
      }
    }

    // Extra in target locale
    for (const key of current.keys()) {
      if (!baseKeys.has(key)) {
        console.error(`[i18n:check] Extra key in "${locale}.json" (missing from "${baseLocale}.json"): ${key}`);
        hasError = true;
      }
    }
  }

  if (hasError) {
    console.error('[i18n:check] FAILED: Locale files must contain identical, non-empty keys across en, hi, and gu.');
    process.exit(1);
  }

  console.log(`[i18n:check] PASSED: ${baseKeys.size} translation keys verified across ${LOCALES.join(', ')}.`);
}

main();
