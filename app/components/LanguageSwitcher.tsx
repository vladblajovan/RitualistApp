'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { HiCheck, HiChevronDown, HiGlobeAlt } from 'react-icons/hi';
import { chosenLocaleKey, localeLabels, localePath, locales, splitPathname, type Locale } from '../i18n/locales';
import { siteCopy } from '../i18n/site';
import { trackEvent } from '../lib/analytics';

/** Takes the visitor to the same page in another language, and remembers the choice for the next visit. */
export function useChooseLocale() {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { locale, path } = splitPathname(pathname);

  function choose(next: Locale) {
    try {
      window.localStorage.setItem(chosenLocaleKey, next);
    } catch {
      // A private window keeps no choice; the menu still works.
    }
    trackEvent({ action: 'language_select', category: 'navigation', label: next });
    if (next === locale) return;
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    router.push(localePath(next, path) + hash);
  }

  return { locale, path, choose };
}

/**
 * The language menu: a small globe button with the language's code, opening a list of the six
 * languages, each in its own name. It fits every width, so it stays in the header on a phone too.
 */
export default function LanguageSwitcher({
  className = '',
  menuClassName = 'absolute right-0 top-full mt-2',
}: {
  className?: string;
  /** Where the list opens; a header on a phone may pin it to the screen's right edge. */
  menuClassName?: string;
}) {
  const { locale, choose } = useChooseLocale();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const label = siteCopy[locale].language;

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        root.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${localeLabels[locale]}`}
        className="inline-flex h-10 items-center gap-1 rounded-full px-2 sm:px-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-900/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-white/10"
      >
        <HiGlobeAlt className="h-5 w-5" aria-hidden />
        <span className="hidden uppercase tracking-wide min-[400px]:inline">{locale}</span>
        <HiChevronDown className={`hidden h-3.5 w-3.5 opacity-60 sm:block transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div
          id={listId}
          role="menu"
          aria-label={label}
          className={`${menuClassName} z-[60] w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_20px_50px_rgba(15,23,42,0.18)] dark:border-white/10 dark:bg-[#101b2a]`}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
            const at = items.indexOf(document.activeElement as HTMLButtonElement);
            const next = (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
            items[next]?.focus();
          }}
        >
          {locales.map((code) => {
            const current = code === locale;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={current}
                lang={code}
                onClick={() => {
                  setOpen(false);
                  choose(code);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm focus:outline-none focus-visible:bg-slate-100 dark:focus-visible:bg-white/10 ${
                  current ? 'font-bold text-[#075cb5] dark:text-[#7bdcff]' : 'font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10'
                }`}
              >
                {localeLabels[code]}
                {current && <HiCheck className="h-4 w-4" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** The six languages as a plain row of links, for a page's footer. */
export function LanguageLinks({ className = '' }: { className?: string }) {
  const { locale, path } = useChooseLocale();
  return (
    <nav aria-label={siteCopy[locale].language} className={`flex flex-wrap items-center gap-1 text-sm ${className}`}>
      <HiGlobeAlt className="mr-1 h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden />
      {locales.map((code) => (
        <Link
          key={code}
          href={localePath(code, path)}
          hrefLang={code}
          lang={code}
          aria-current={code === locale ? 'page' : undefined}
          onClick={() => {
            try {
              window.localStorage.setItem(chosenLocaleKey, code);
            } catch {
              // A private window keeps no choice; the link still works.
            }
            trackEvent({ action: 'language_select', category: 'navigation', label: `footer:${code}` });
          }}
          className={`rounded-full px-2.5 py-1 transition ${
            code === locale
              ? 'bg-slate-900/5 font-bold text-[#15181c] dark:bg-white/10 dark:text-white'
              : 'text-slate-600 hover:text-[#075cb5] dark:text-slate-300 dark:hover:text-[#7bdcff]'
          }`}
        >
          {localeLabels[code]}
        </Link>
      ))}
    </nav>
  );
}
