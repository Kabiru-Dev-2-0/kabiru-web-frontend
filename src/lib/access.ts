import { Jenjang } from "@/types/auth";

// Halaman yang tidak terdaftar di sini bisa diakses semua jenjang
const PAGE_ACCESS: Record<string, Jenjang[]> = {
  // "/practice": ["SMA"],
};

export function canAccess(path: string, jenjang?: Jenjang): boolean {
  const rule = Object.entries(PAGE_ACCESS).find(
    ([page]) => path === page || path.startsWith(`${page}/`),
  );
  if (!rule) return true;
  return !!jenjang && rule[1].includes(jenjang);
}