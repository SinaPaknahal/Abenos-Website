const FA = "۰۱۲۳۴۵۶۷۸۹";

/** Convert Latin digits in a string to Persian digits. */
export function faDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA[Number(d)]);
}

/** Number formatting with Persian digits and grouping (e.g. ۱۲٬۵۰۰). */
export function faNumber(n: number, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat("fa-IR", opts).format(n);
}

/** Prices in Toman. Kept for future use; the site shows no prices today. */
export function faPrice(toman: number): string {
  return `${faNumber(toman * 10)} ریال`;
}

/** Normalise Arabic/Persian letter variants and digits for search matching. */
export function normalizeFa(s: string): string {
  return s
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/‌/g, " ")
    .toLowerCase()
    .trim();
}

/** Persian/Arabic digits to Latin, spaces removed (for validating phone and postal codes). */
export function toLatinDigits(s: string): string {
  return s
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s-]/g, "");
}
