import { EN_TO_ID } from './i18n/dictionary';
import { ARTICLES, FUNCTION_WORDS, LEADING_QUANT, LEADING_VERBS, PREFIXES, WORDS } from './i18n/lexicon';

export type AppLocale = 'id' | 'en';

const lowerLookup = new Map<string, string>();
for (const [en, id] of Object.entries(EN_TO_ID)) {
  lowerLookup.set(en.toLowerCase(), id);
}

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();

let activeLocale: AppLocale = 'en';
let observer: MutationObserver | null = null;
let isApplying = false;

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG']);

function shouldSkip(node: Node | null): boolean {
  let el: Element | null = node instanceof Element ? node : (node?.parentElement ?? null);
  while (el) {
    if (SKIP_TAGS.has(el.tagName) || el.hasAttribute('data-no-translate')) return true;
    // Preserve <select> values when <option> has no explicit value="..." attribute
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) return true;
    el = el.parentElement;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Offline auto-translate engine (no API, no per-page phrase list).
// Order: exact phrase -> dynamic pattern -> word-by-word glossary + ID word order.
// New pages/buttons get translated automatically as long as their words are
// common dashboard vocabulary. Add `data-no-translate` to opt an element out.
// ---------------------------------------------------------------------------

const memo = new Map<string, string | null>();

function lookupWord(word: string): string | null {
  const lower = word.toLowerCase();
  if (WORDS[lower]) return WORDS[lower];
  if (lower.endsWith('ies') && WORDS[`${lower.slice(0, -3)}y`]) return WORDS[`${lower.slice(0, -3)}y`];
  if (lower.endsWith('es') && WORDS[lower.slice(0, -2)]) return WORDS[lower.slice(0, -2)];
  if (lower.endsWith('s') && WORDS[lower.slice(0, -1)]) return WORDS[lower.slice(0, -1)];
  return null;
}

function matchCase(src: string, out: string): string {
  if (src.length > 1 && src === src.toUpperCase() && /[A-Z]/.test(src)) return out.toUpperCase();
  if (/^[A-Z]/.test(src)) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

function translateWords(text: string): string | null {
  if (text.length > 60 || /[@_]|::|:\/\/|[{}<>=]/.test(text)) return null;
  const lead = text.match(/^[^\p{L}\p{N}]*/u)?.[0] ?? '';
  const tail = text.match(/[^\p{L}\p{N}]*$/u)?.[0] ?? '';
  const body = text.slice(lead.length, text.length - tail.length);
  if (!body) return null;
  const words = body.split(/\s+/);
  if (words.length > 7) return null;

  let known = 0;
  let unknown = 0;
  let hasFunctionWord = false;
  const out: Array<{ src: string; dst: string; verb: boolean; quant: boolean }> = [];

  for (const w of words) {
    const lower = w.toLowerCase();
    if (ARTICLES.has(lower)) continue;
    if (FUNCTION_WORDS.has(lower)) hasFunctionWord = true;
    const isNeutral = /\d/.test(w) || /^[A-Z0-9]{2,6}$/.test(w) || !/\p{L}/u.test(w);
    const tr = isNeutral ? null : lookupWord(w);
    if (tr) known++;
    else if (!isNeutral) unknown++;
    out.push({
      src: w,
      dst: tr ? matchCase(w, tr) : w,
      verb: LEADING_VERBS.has(lower),
      quant: LEADING_QUANT.has(lower)
    });
  }

  if (known === 0 || unknown > Math.floor(out.length / 3)) return null;

  // Indonesian noun phrases are head-first: "Active Users" -> "Pengguna Aktif"
  let ordered = out;
  if (!hasFunctionWord && out.length > 1) {
    let start = 0;
    while (start < out.length && (out[start].verb || out[start].quant || /^\d[\d.,]*$/.test(out[start].src)))
      start++;
    ordered = [...out.slice(0, start), ...out.slice(start).reverse()];
    // Re-apply capitalization style by position (Title vs sentence case)
    const titleCase = out.every((t) => /^[A-Z0-9]/.test(t.src));
    ordered = ordered.map((t, i) => ({
      ...t,
      dst:
        titleCase || i === 0
          ? t.dst.charAt(0).toUpperCase() + t.dst.slice(1)
          : t.dst.toLowerCase() === t.dst
            ? t.dst
            : t.dst.charAt(0).toLowerCase() + t.dst.slice(1)
    }));
  }

  const result = `${lead}${ordered.map((t) => t.dst).join(' ')}${tail}`;
  return result === text ? null : result;
}

function translateCore(text: string): string | null {
  if (memo.has(text)) return memo.get(text) ?? null;
  let result: string | null = EN_TO_ID[text] ?? lowerLookup.get(text.toLowerCase()) ?? null;

  if (!result) {
    // Dynamic dashboard & table patterns
    const pctComplete = text.match(/^(\d+)%\s+complete$/i);
    const vsPrevDays = text.match(/^vs\s+prev\s+(\d+)\s+days$/i);
    const interactiveEcharts = text.match(/^Interactive ECharts bar \+ trend line \((\d+)D\)$/i);
    const newSignups = text.match(/^([\d.,]+)\s+new\s+signups$/i);
    const matchingFilters = text.match(/^(\d+)\s+matching\s+filters$/i);
    const activeAccounts = text.match(/^(\d+)\s+active\s+accounts$/i);
    const rowsSelected = text.match(/^(\d+)\s+row(?:s)?\s+selected$/i);
    const perPage = text.match(/^(\d+)\s+\/\s+page$/i);

    if (pctComplete) result = `${pctComplete[1]}% selesai`;
    else if (vsPrevDays) result = `vs ${vsPrevDays[1]} hari lalu`;
    else if (interactiveEcharts) result = `Grafik batang & garis tren interaktif (${interactiveEcharts[1]}H)`;
    else if (newSignups) result = `${newSignups[1]} pendaftaran baru`;
    else if (matchingFilters) result = `${matchingFilters[1]} cocok filter`;
    else if (activeAccounts) result = `${activeAccounts[1]} akun aktif`;
    else if (rowsSelected) result = `${rowsSelected[1]} baris dipilih`;
    else if (perPage) result = `${perPage[1]} / halaman`;
  }

  if (!result) {
    // "12 mins ago", "3 hours ago", "2 days ago"
    const ago = text.match(/^(\d+)\s+(mins?|minutes?|hrs?|hours?|days?|weeks?|months?)\s+ago$/i);
    if (ago) {
      const unit = ago[2].toLowerCase();
      const idUnit =
        unit.startsWith('m') && !unit.startsWith('mo')
          ? 'menit'
          : unit.startsWith('h')
            ? 'jam'
            : unit.startsWith('d')
              ? 'hari'
              : unit.startsWith('w')
                ? 'minggu'
                : 'bulan';
      result = `${ago[1]} ${idUnit} lalu`;
    } else if (/^just now$/i.test(text)) result = 'Baru saja';
    else if (/^yesterday$/i.test(text)) result = 'Kemarin';
    else if (/^never$/i.test(text)) result = 'Belum pernah';
  }

  if (!result) {
    for (const [re, idPrefix] of PREFIXES) {
      if (re.test(text)) {
        const rest = text.replace(re, '');
        result = `${idPrefix}${translateCore(rest) ?? rest}`;
        break;
      }
    }
  }

  if (!result) {
    // "4 members", "3 subsystems monitored", "Showing 1 to 10 of 50"
    const showing = text.match(/^showing\s+(\d+)\s*(?:-|to)\s*(\d+)\s+of\s+(\d+)(.*)$/i);
    const counted = text.match(/^([\d.,]+)\s+(.+)$/);
    if (showing) {
      result = `Menampilkan ${showing[1]}–${showing[2]} dari ${showing[3]}${showing[4] ? ` ${translateCore(showing[4].trim()) ?? showing[4].trim()}` : ''}`;
    } else if (counted) {
      const inner = translateCore(counted[2]);
      if (inner) result = `${counted[1]} ${inner}`;
    }
  }

  if (!result) result = translateWords(text);

  memo.set(text, result);
  return result;
}

function translatePhrase(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !/\p{L}/u.test(trimmed)) return null;
  const translated = translateCore(trimmed);
  if (!translated) return null;
  const lead = raw.match(/^\s*/)?.[0] ?? '';
  const trail = raw.match(/\s*$/)?.[0] ?? '';
  return `${lead}${translated}${trail}`;
}

/** Translate a single string with the same engine used by the DOM observer (handy for toasts/tests). */
export function autoTranslate(text: string, locale: AppLocale = activeLocale): string {
  if (locale === 'en') return text;
  return translatePhrase(text) ?? text;
}

function processTextNode(node: Text) {
  if (shouldSkip(node)) return;
  const current = node.nodeValue ?? '';
  if (!current.trim()) return;

  if (activeLocale === 'en') {
    const orig = originalTextMap.get(node);
    if (orig !== undefined && orig !== current) {
      node.nodeValue = orig;
    }
    return;
  }

  // activeLocale === 'id'
  const orig = originalTextMap.get(node);
  if (orig !== undefined) {
    const expected = translatePhrase(orig);
    // Ignore delayed MutationObserver microtasks triggered by our own translation
    if (expected === current) return;
  }

  const source = orig ?? current;
  const translated = translatePhrase(source);
  if (translated && translated !== current) {
    if (!orig) originalTextMap.set(node, current);
    node.nodeValue = translated;
  } else if (orig && current !== orig) {
    // Framework updated the text node to a brand-new dynamic English phrase
    const nextTranslated = translatePhrase(current);
    if (nextTranslated) {
      originalTextMap.set(node, current);
      node.nodeValue = nextTranslated;
    } else {
      originalTextMap.delete(node);
    }
  }
}

function processElementAttrs(el: Element) {
  if (shouldSkip(el)) return;
  for (const attr of ['placeholder', 'title'] as const) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    const saved = originalAttrMap.get(el) ?? {};
    if (activeLocale === 'en') {
      const origVal = saved[attr];
      if (origVal && origVal !== val) el.setAttribute(attr, origVal);
    } else {
      const origVal = saved[attr];
      if (origVal && translatePhrase(origVal) === val) continue;
      const src = origVal ?? val;
      const tr = translatePhrase(src);
      if (tr && tr !== val) {
        saved[attr] = src;
        originalAttrMap.set(el, saved);
        el.setAttribute(attr, tr);
      }
    }
  }
}

function walkAndApply(root: Node) {
  if (typeof document === 'undefined') return;
  isApplying = true;
  try {
    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root as Text);
      return;
    }
    if (root instanceof Element) {
      processElementAttrs(root);
      const elems = root.querySelectorAll('[placeholder], [title]');
      elems.forEach(processElementAttrs);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let current = walker.nextNode();
    while (current) {
      processTextNode(current as Text);
      current = walker.nextNode();
    }
  } finally {
    // Flush any queued mutations caused by our own DOM writes before releasing guard
    observer?.takeRecords();
    isApplying = false;
  }
}

export function registerTranslations(extra: Record<string, string>): void {
  memo.clear();
  for (const [en, id] of Object.entries(extra)) {
    EN_TO_ID[en] = id;
    lowerLookup.set(en.toLowerCase(), id);
  }
  if (typeof document !== 'undefined' && activeLocale === 'id') {
    walkAndApply(document.body);
  }
}

function ensureObserver(): void {
  if (typeof document === 'undefined' || observer) return;
  observer = new MutationObserver((mutations) => {
    if (isApplying || activeLocale === 'en') return;
    for (const m of mutations) {
      if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
        isApplying = true;
        try {
          processTextNode(m.target as Text);
        } finally {
          observer?.takeRecords();
          isApplying = false;
        }
      } else if (m.type === 'childList') {
        for (const added of Array.from(m.addedNodes)) {
          walkAndApply(added);
        }
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

export function setAutoTranslateLocale(locale: AppLocale): void {
  activeLocale = locale;
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  if (locale === 'id') {
    ensureObserver();
    walkAndApply(document.body);
  } else {
    walkAndApply(document.body);
    observer?.disconnect();
    observer = null;
  }
}

export function startAutoTranslate(initialLocale: AppLocale): () => void {
  activeLocale = initialLocale;
  if (typeof document === 'undefined') return () => {};
  document.documentElement.lang = initialLocale;

  if (initialLocale === 'id') {
    walkAndApply(document.body);
    ensureObserver();
  }

  return () => {
    observer?.disconnect();
    observer = null;
  };
}
