/**
 * Student Name Validator Utility supporting Latin, Arabic, and Kurdish Sorani.
 */

const FOLD: Record<string, string> = {
  // Latin look-alikes (Cyrillic, Greek)
  'а':'a','е':'e','о':'o','с':'c','к':'k','і':'i','у':'y','ѕ':'s','ј':'j','һ':'h',
  'ο':'o','ι':'i','κ':'k','α':'a','ɑ':'a',
  // Arabic / Kurdish Sorani / Persian -> Latin
  'ا':'a','أ':'a','إ':'a','آ':'a','ٱ':'a',
  'ب':'b','پ':'p','ت':'t','ث':'s','ج':'j','چ':'c','ح':'h','خ':'kh','د':'d','ذ':'z',
  'ر':'r','ڕ':'r','ز':'z','ژ':'j','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z',
  'ع':'','غ':'g','ڤ':'v','ف':'f','ق':'q','ک':'k','ك':'k','گ':'g','ل':'l','ڵ':'l',
  'م':'m','ن':'n','ه':'h','ە':'e','ة':'e',
  'و':'o','ۆ':'o','ۇ':'u','ۋ':'w',
  'ي':'y','ی':'y','ى':'y','ے':'y','ێ':'e',
  'ء':'','ـ':'',
  // Arabic-Indic and Persian digits -> ASCII digits
  '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
  '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
};

const normalizeBase = (s: string): string => {
  let t = String(s || '').normalize('NFKD');
  t = t.replace(/[يیى\u06D2\u06D3]\u0654/g, '').replace(/[وۆ]\u0654/g, 'o');
  t = t.replace(/[\u0300-\u036f\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
  return t
    .toLowerCase()
    .split('')
    .map((ch) => (FOLD[ch] !== undefined ? FOLD[ch] : ch))
    .join('');
};

const ROYA_RE = /^r[ou][uoiw]?[yij]?([ae]h?|h)$/;
const ABUBAKR_RE = /(ab[ou]?b[aou]k?r|abubakr|abobakr|abubkr)/i;
const FUZZY_MIN = 2;

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export const STUDENT_NAME_ERROR = 'Invalid student name. Please enter your full registered name.';

export function isBlockedStudentName(name: string): boolean {
  if (!name || !name.trim()) return false;
  const raw = String(name).trim();
  const norm = normalizeBase(raw);
  if (!norm) return false;

  const parts = norm.split(/\s+/).filter(Boolean);

  const matchesRoya = parts.some(
    (p) =>
      ROYA_RE.test(p) ||
      levenshteinDistance(p, 'roya') <= FUZZY_MIN ||
      p.includes('roya') ||
      p.includes('roye')
  );

  const matchesAbubakr = parts.some(
    (p) =>
      ABUBAKR_RE.test(p) ||
      levenshteinDistance(p, 'abubakr') <= FUZZY_MIN ||
      p.includes('abubakr') ||
      p.includes('abobakr')
  );

  if (matchesRoya || matchesAbubakr || (norm.includes('roya') && norm.includes('abubakr'))) {
    return true;
  }

  return false;
}

export const isBannedStudentName = isBlockedStudentName;
