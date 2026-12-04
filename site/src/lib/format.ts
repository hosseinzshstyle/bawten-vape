const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** همه‌ی ارقام لاتین را به ارقام فارسی تبدیل می‌کند. */
export function toFaNumbers(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => FA_DIGITS[Number(digit)]);
}

/** ارقام فارسی و عربیِ تایپ‌شده را به لاتین برمی‌گرداند (برای شماره‌ی تماس). */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(AR_DIGITS.indexOf(digit)));
}

/** قیمت فقط وقتی نمایش داده می‌شود که تأیید شده باشد. */
export function formatPrice(toman: number): string {
  return `${toFaNumbers(toman.toLocaleString("en-US"))} تومان`;
}
