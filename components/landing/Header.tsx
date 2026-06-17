"use client";

import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#fiyatlar", label: "Fiyatlar" },
  { href: "#galeri", label: "Galeri" },
  { href: "#ekip", label: "Ekip" },
  { href: "#yorumlar", label: "Yorumlar" },
  { href: "#iletisim", label: "İletişim" },
];

// Sayfanin en ustundeyken tamamen seffaf (hero videosunun uzerinde durur);
// 50px esiginden sonra yari saydam koyu + blur zemine doner.
export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-black/80 backdrop-blur border-b border-gold/25"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3 sm:gap-6">
        {/* Iki tonlu, iki kademeli logo: ana ad krem ve buyuk, devami altin ve
            belirgin sekilde kucuk (~%57 punto), ayni satirda baseline hizali */}
        <a href="#top" className="font-display flex items-baseline gap-2 shrink-0 min-w-0">
          <span className="text-xl sm:text-2xl md:text-[1.7rem] text-cream leading-none">
            RandevuPro
          </span>
          <span className="hidden sm:inline text-sm md:text-base text-gold leading-none tracking-wide">
            Erkek Kuaförü
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm uppercase tracking-widest text-cream/80 hover:text-gold transition-colors duration-200"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href="#randevu"
          className="bg-gold text-ink text-xs sm:text-sm font-semibold uppercase tracking-widest px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-sm hover:bg-gold/90 transition-colors duration-200 shrink-0 whitespace-nowrap"
        >
          Randevu Al
        </a>
      </div>
    </header>
  );
}
