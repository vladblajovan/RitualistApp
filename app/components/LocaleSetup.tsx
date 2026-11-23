'use client';

import { useEffect } from 'react';
import type { Locale } from '../i18n/locales';

/**
 * Sets the page's language for assistive tech. Taking a visitor to the page in their own language
 * happens earlier, in the root layout's head script, so the English page never flashes first.
 */
export default function LocaleSetup({ locale }: { locale: Locale; path?: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
