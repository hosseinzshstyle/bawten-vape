export const site = {
  name: "باطن ویپ",
  latinName: "BAWTEN",
  tagline: "پاد سیستم، سالت نیکوتین، کویل و کارتریج",
  hours: "هر روز، ۹:۰۰ تا ۲۴:۰۰",
  social: {
    telegram: "https://t.me/bawten_vape",
    instagram: "https://instagram.com/bawten_vape",
    handle: "bawten_vape",
  },
} as const;

export type BranchSlug = "shiraz" | "isfahan";

export type Branch = {
  slug: BranchSlug;
  city: string;
  district: string;
  address: string;
  /** نمایش برای کاربر، با ارقام فارسی */
  phone: string;
  /** برای لینک واتساپ و tel */
  phoneIntl: string;
  mapsUrl: string;
};

const mapsSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const branches: Branch[] = [
  {
    slug: "shiraz",
    city: "شیراز",
    district: "صدرا",
    address: "صدرا، فاز ۱، خیابان شقایق ۳",
    phone: "۰۹۰۱۸۴۳۰۵۲۷",
    phoneIntl: "989018430527",
    mapsUrl: mapsSearch("شیراز صدرا فاز ۱ خیابان شقایق ۳"),
  },
  {
    slug: "isfahan",
    city: "اصفهان",
    district: "بلوار پروین",
    address: "بلوار پروین، خیابان هفت‌تیر، ورودی پارک ۲۰۰۰",
    phone: "۰۹۱۹۷۶۵۸۳۸۹",
    phoneIntl: "989197658389",
    mapsUrl: mapsSearch("اصفهان بلوار پروین خیابان هفت‌تیر پارک ۲۰۰۰"),
  },
];

export function getBranch(slug: string): Branch | undefined {
  return branches.find((branch) => branch.slug === slug);
}

export function whatsappUrl(phoneIntl: string, text?: string): string {
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${phoneIntl}${query}`;
}
