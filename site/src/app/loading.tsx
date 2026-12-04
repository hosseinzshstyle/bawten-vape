import { LogoMark } from "@/components/logo-mark";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-6">
      <LogoMark size={44} />
      <p className="text-[13px] tracking-[0.04em] text-muted-foreground">
        در حال بارگذاری
      </p>
    </div>
  );
}
