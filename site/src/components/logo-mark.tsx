import Image from "next/image";
import { cn } from "cn";

/*
  نشان «BW» از فایل لوگو برش داده می‌شود.
  تصویر ۶۴۰×۶۴۰ است و نشان در محدوده‌ی x ۱۸۵..۵۲۰ و y ۴۰..۴۰۰ قرار دارد.
  `mix-blend-lighten` پس‌زمینه‌ی مشکیِ فایل را با پس‌زمینه‌ی تیره‌ی سایت یکی می‌کند
  تا دور نشان کادر مشکی دیده نشود.
*/
export function LogoMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const scale = size / 360;

  return (
    <span
      aria-hidden
      className={cn("relative block shrink-0 overflow-hidden", className)}
      style={{ height: size, width: size * (335 / 360) }}
    >
      <Image
        src="/logo.jpg"
        alt=""
        width={640}
        height={640}
        className="absolute max-w-none mix-blend-lighten"
        style={{
          width: size * (640 / 360),
          height: size * (640 / 360),
          left: -(185 * scale),
          top: -(40 * scale),
        }}
      />
    </span>
  );
}
