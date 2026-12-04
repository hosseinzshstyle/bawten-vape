/**
 * دود ملایم کنار سایت؛ شش شاخه که آرام از پایین بالا می‌روند و محو می‌شوند.
 * هر شاخه در globals.css با nth-child جای و سرعت خودش را دارد و
 * با `prefers-reduced-motion` متوقف می‌شود.
 */
const WISPS = 6;

export function SmokeBackdrop() {
  return (
    <div aria-hidden className="smoke">
      {Array.from({ length: WISPS }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}
