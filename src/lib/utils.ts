
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Country } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-') 
    .replace(/[^\w\-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function formatPrice(price: number, country?: Country) {
  const defaultLocale = 'bn-BD';
  const defaultCurrency = 'BDT';

  const locale = country?.locale || defaultLocale;
  const currency = country?.currency || defaultCurrency;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(price);
}

/**
 * Normalize an image URL for use with `next/image`.
 *
 * - returns a local path (placeholder) when the value is falsy or points to an
 *   external host that we do not want to load.
 * - leaves relative/absolute local URLs untouched.
 */
export function sanitizeImageUrl(url?: string | null): string {
  // Always prefer local resources. any request for a remote image will be
  // be dropped in favour of our built‑in placeholder.  This keeps us from
  // having to configure `next.config.js` for every third‑party demo host and
  // enforces the "all assets come from the local machine" requirement.
  if (!url) {
    return '/images/placeholder.svg';
  }

  // if it's already a local path we can just return it
  if (!url.startsWith('http')) {
    return url;
  }

  try {
    const parsed = new URL(url);
    // we deliberately do *not* support any remote hosts.  if you later decide
    // to allow an external domain, add it to this list, but by default we
    // fallback to the local placeholder which is stored in /public/images.
    const allowed: string[] = [];
    if (allowed.includes(parsed.hostname)) {
      return url;
    }
  } catch {
    // if URL parsing fails just fall through to placeholder
  }

  return '/images/placeholder.svg';
}
