export const DEFAULT_SECTION_ORDER = [
  'about',
  'projects',
  'experience',
  'certificates',
  'contact'
] as const;

export type SectionKey = typeof DEFAULT_SECTION_ORDER[number];

/**
 * Sanitizes and normalizes the section showcase sequence so that
 * all canonical sections are always present in the defined order,
 * with no missing sections and no invalid/duplicate keys.
 */
export function sanitizeSectionOrder(order?: string[] | null): string[] {
  if (!Array.isArray(order) || order.length === 0) {
    return [...DEFAULT_SECTION_ORDER];
  }
  const result: string[] = [];
  const validSet = new Set<string>(DEFAULT_SECTION_ORDER);
  for (const s of order) {
    if (typeof s === 'string') {
      const clean = s.trim().toLowerCase();
      if (validSet.has(clean) && !result.includes(clean)) {
        result.push(clean);
      }
    }
  }
  // Append any canonical sections that were missing
  for (const s of DEFAULT_SECTION_ORDER) {
    if (!result.includes(s)) {
      result.push(s);
    }
  }
  return result;
}

/**
 * Safely parses and bounds an order number to a positive integer (min 1).
 */
export function sanitizeOrderNum(val?: number | string | null, fallback?: number): number | undefined {
  if (val === undefined || val === null) return fallback;
  const str = String(val).trim();
  if (str === '') return fallback;
  const n = Number(str);
  if (isNaN(n)) return fallback;
  return Math.max(1, Math.floor(n));
}

export function getOrderScore(val?: number | string | null): number {
  if (val === undefined || val === null) return 9999;
  const str = String(val).trim();
  if (str === '') return 9999;
  const n = Number(str);
  return isNaN(n) ? 9999 : n;
}

export function sortByOrder<T extends { order_num?: number | string | null; orderNum?: number | string | null; created_at?: string; id?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const scoreA = getOrderScore(a.order_num ?? a.orderNum);
    const scoreB = getOrderScore(b.order_num ?? b.orderNum);
    if (scoreA !== scoreB) {
      return scoreA - scoreB;
    }
    if (a.created_at && b.created_at) {
      const timeDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (!isNaN(timeDiff) && timeDiff !== 0) return timeDiff;
    }
    return String(a.id || '').localeCompare(String(b.id || ''));
  });
}

/**
 * Re-orders an item from fromIndex to toIndex, and normalizes all items
 * with clean 1-based sequential order numbers (1, 2, 3...)
 */
export function reorderWithSequentialNumbers<T extends { order_num?: number; orderNum?: number }>(
  items: T[],
  fromIndex: number,
  toIndex: number
): T[] {
  const sorted = sortByOrder(items);
  if (fromIndex < 0 || fromIndex >= sorted.length || toIndex < 0 || toIndex >= sorted.length) {
    return sorted;
  }
  const result = [...sorted];
  const [moved] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, moved);

  return result.map((item, idx) => ({
    ...item,
    order_num: idx + 1,
    orderNum: idx + 1
  }));
}

/**
 * Normalizes all items to clean sequential 1-based order numbers (1, 2, 3...).
 */
export function normalizeOrderNumbers<T extends { order_num?: number; orderNum?: number }>(
  items: T[]
): T[] {
  const sorted = sortByOrder(items);
  return sorted.map((item, idx) => ({
    ...item,
    order_num: idx + 1,
    orderNum: idx + 1
  }));
}

