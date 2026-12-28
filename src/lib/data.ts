import { getCollection } from 'astro:content';

export async function getServices() {
  return (await getCollection('services', (s) => s.data.published)).sort(
    (a, b) => a.data.order - b.data.order || a.data.name_en.localeCompare(b.data.name_en),
  );
}

export async function getArticles() {
  return (await getCollection('articles', (a) => a.data.published)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

export async function getDoctors() {
  return (await getCollection('doctors')).sort((a, b) => a.data.order - b.data.order);
}

import categoryData from '../data/categories.json';
export const categories = categoryData.categories;
export const categoryOrder = categories.map((c) => c.id);
export function catName(id: string): string {
  return categories.find((c) => c.id === id)?.name ?? id;
}
export function subgroupsOf(id: string): { id: string; name: string; desc_th: string; desc_en: string }[] {
  return ((categories.find((c) => c.id === id) as any)?.subgroups ?? []) as any[];
}
export function catDesc(id: string, lang: 'th' | 'en'): string {
  const c: any = categories.find((x) => x.id === id);
  return c ? (lang === 'en' ? c.desc_en || c.desc_th : c.desc_th) : '';
}

export async function getCases() {
  return (await getCollection('cases', (c) => c.data.published)).sort(
    (a, b) => a.data.order - b.data.order || b.data.date.getTime() - a.data.date.getTime(),
  );
}

/** Reference fields store a file path; turn it into the service id (file name without .md). */
export function refToId(ref: string): string {
  return (ref || '').split('/').pop()!.replace(/\.md$/, '');
}

export async function getMuses() {
  return (await getCollection('muses', (m) => m.data.published)).sort(
    (a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name),
  );
}

/** Case Review filter: the kind of treatment in each case. */
export const treatments = [
  { id: 'filler', en: 'Filler', th: 'ฟิลเลอร์' },
  { id: 'botulinum', en: 'Botulinum', th: 'โบทูลินัม ท็อกซิน' },
  { id: 'booster', en: 'PN & Skin Booster', th: 'PN และสกินบูสเตอร์' },
  { id: 'pcl', en: 'PCL', th: 'PCL กระตุ้นคอลลาเจน' },
  { id: 'lifting', en: 'Lifting', th: 'ยกกระชับ HIFU / RF' },
  { id: 'laser', en: 'Laser', th: 'เลเซอร์' },
  { id: 'hair', en: 'Hair', th: 'ผมและหนังศีรษะ' },
  { id: 'body', en: 'Body', th: 'รูปร่าง' },
];
export function treatmentName(id: string): string {
  return treatments.find((x) => x.id === id)?.en ?? '';
}

/** Price used to order programmes from lowest to highest within a category. */
export function sortPrice(s: { data: { price_from?: string | null; prices?: { price?: string | null }[] | null } }) {
  const num = (v?: string | null) => {
    const m = String(v ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  };
  const from = String(s.data.price_from ?? '');
  if (from.includes('/shot')) {
    const totals = (s.data.prices ?? []).map((p) => String(p.price ?? '')).filter((v) => v && !v.includes('/')).map(num).filter((n) => !isNaN(n));
    if (totals.length) return Math.min(...totals);
  }
  const n = num(from);
  return isNaN(n) ? Number.POSITIVE_INFINITY : n;
}

export const museName = (d: { name: string; name_en?: string }, lang: string) => (lang === 'en' && d.name_en) || d.name;
export const igHandle = (v?: string) => (v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[/?].*$/, '').replace(/^@/, '');

export async function getPrivileges() {
  return (await getCollection('privileges', (p) => p.data.published)).sort((a, b) => a.data.order - b.data.order);
}
