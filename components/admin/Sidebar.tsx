"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/randevular", label: "Randevular" },
  { href: "/admin/musteriler", label: "Müşteriler" },
  { href: "/admin/ayarlar", label: "Ayarlar" },
  { href: "/admin/raporlar", label: "Raporlar" },
];

// Masaustunde sol kenar cubugu; mobilde ust bar + yatay kaydirilabilir menu
export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <aside className="w-full md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-[#e5e1d8] bg-white flex flex-col">
      <div className="px-4 md:px-6 py-4 md:py-7 md:border-b border-[#e5e1d8] flex items-center justify-between md:block">
        <div>
          <Link href="/admin" className="font-display text-xl">
            RandevuPro
          </Link>
          <p className="text-xs uppercase tracking-widest text-gold mt-0.5 md:mt-1">
            Yönetim Paneli
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="md:hidden text-sm text-coal/60 hover:text-red-800 transition-colors duration-150"
        >
          Çıkış
        </button>
      </div>

      <nav className="flex md:flex-col md:flex-1 overflow-x-auto md:overflow-visible border-t md:border-t-0 border-[#eee9df] md:py-4">
        {LINKS.map((l) => {
          const active =
            l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap px-4 md:px-6 py-3 text-sm transition-colors duration-150 border-b-2 md:border-b-0 md:border-l-2 ${
                active
                  ? "border-gold bg-paper-2 font-semibold"
                  : "border-transparent text-coal/70 hover:text-coal hover:bg-paper-2"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden md:block px-6 py-5 border-t border-[#e5e1d8]">
        <a
          href="/"
          className="block text-sm text-coal/60 hover:text-coal transition-colors duration-150 mb-3"
        >
          ← Siteye dön
        </a>
        <button
          type="button"
          onClick={logout}
          className="text-sm text-coal/60 hover:text-red-800 transition-colors duration-150"
        >
          Çıkış yap
        </button>
      </div>
    </aside>
  );
}
