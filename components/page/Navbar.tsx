"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInstagram,
  faFacebook,
  faYoutube,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

const informationMenus = [
  {
    title: "Berita",
    description: "Informasi dan berita terbaru HUMANIKA",
    href: "/berita",
  },
  {
    title: "Galeri",
    description: "Dokumentasi kegiatan dan aktivitas",
    href: "/galeri",
  },
  {
    title: "PMB",
    description: "Informasi penerimaan mahasiswa baru",
    href: "/pmb",
  },
  {
    title: "Kegiatan",
    description: "Agenda dan program kerja HUMANIKA",
    href: "/kegiatan",
  },
];

const socialMenus = [
  {
    title: "Instagram",
    href: "https://instagram.com/",
    icon: faInstagram,
    color: "text-pink-500",
  },
  {
    title: "Facebook",
    href: "https://facebook.com/",
    icon: faFacebook,
    color: "text-blue-600",
  },
  {
    title: "YouTube",
    href: "https://youtube.com/",
    icon: faYoutube,
    color: "text-red-600",
  },
  {
    title: "WhatsApp",
    href: "https://wa.me/",
    icon: faWhatsapp,
    color: "text-emerald-600",
  },
];

export default function Navbar() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [informationOpen, setInformationOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  const closeMobile = () => {
    setMobileOpen(false);
    setInformationOpen(false);
    setSocialOpen(false);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 w-full">
      <nav
        className={`relative w-full border-b border-slate-900/10 transition-colors duration-300 ${
          mobileOpen ? "bg-white/95 backdrop-blur-2xl" : "bg-white/40 backdrop-blur-md"
        }`}
      >
        {/* NAVBAR MAIN */}
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 md:px-8">

          {/* LOGO */}
          <Link
            href="/"
            onClick={closeMobile}
            className="group flex shrink-0 items-center gap-3"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-xl  p-1.5 transition group-hover:border-blue-600/40 group-hover:bg-blue-500/15">
              <Image
                src="/images/logo.png"
                alt="Logo HUMANIKA"
                width={60}
                height={60}
                priority
                className="h-full w-full object-contain"
              />
            </div>

            <div className="hidden sm:block">
              <h1 className="text-sm font-black tracking-[2px] text-slate-900">
                HUMANIKA
              </h1>

              <p className="mt-0.5 text-[9px] font-semibold tracking-[1.5px] text-blue-600">
                UNBAJA
              </p>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-1 lg:flex">

            {/* BERANDA */}
            <Link
              href="/"
              className={`relative rounded-lg px-4 py-2.5 text-[13px] font-medium transition ${
                isActive("/")
                  ? "text-blue-600"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Beranda

              {isActive("/") && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-blue-600" />
              )}
            </Link>

            {/* TENTANG */}
            <Link
              href="/tentang"
              className={`relative rounded-lg px-4 py-2.5 text-[13px] font-medium transition ${
                isActive("/tentang")
                  ? "text-blue-600"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Tentang

              {isActive("/tentang") && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-blue-600" />
              )}
            </Link>

            {/* DROPDOWN INFORMASI */}
    
<div className="group relative">
  <button
    type="button"
    onClick={() => setInformationOpen(!informationOpen)}
    onMouseEnter={() => setInformationOpen(true)}
    className="flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium text-black transition hover:text-black"
  >
    Informasi

    <ChevronDown
      size={15}
      className={`transition-transform duration-300 ${
        informationOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  <div
    onMouseLeave={() => setInformationOpen(false)}
    className={`absolute left-0 top-full w-72 pt-3 transition-all duration-300 ${
      informationOpen
        ? "visible translate-y-0 opacity-100"
        : "invisible -translate-y-2 opacity-0"
    }`}
  >
    <div className="bg-white p-2 shadow-[0_15px_35px_rgba(0,0,0,0.08)]">
      {informationMenus.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="group/item flex items-center justify-between px-4 py-3 transition hover:bg-black/[0.04]"
        >
          <div>
            <p className="text-sm font-semibold text-black">
              {item.title}
            </p>

            <p className="mt-1 text-[10px] text-black/60">
              {item.description}
            </p>
          </div>

          <ArrowUpRight
            size={15}
            className="text-black/50 transition group-hover/item:-translate-y-1 group-hover/item:translate-x-1 group-hover/item:text-black"
          />
        </Link>
      ))}

    </div>
  </div>
</div>

            {/* DROPDOWN MEDSOS */}
            <div className="group relative">
              <button
                type="button"
                onClick={() => setSocialOpen(!socialOpen)}
                onMouseEnter={() => setSocialOpen(true)}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-900/5 hover:text-slate-950"
              >
                Medsos

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-300 ${
                    socialOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                onMouseLeave={() => setSocialOpen(false)}
                className={`absolute left-0 top-full w-52 pt-4 transition-all duration-300 ${
                  socialOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-2 opacity-0"
                }`}
              >
                <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl backdrop-blur-2xl">

                  {socialMenus.map((item) => (
                    <a
                      key={item.title}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <FontAwesomeIcon
                        icon={item.icon}
                        className={`${item.color} text-lg`}
                      />

                      {item.title}

                      <ArrowUpRight
                        size={13}
                        className="ml-auto text-slate-400"
                      />
                    </a>
                  ))}

                </div>
              </div>
            </div>

            {/* KONTAK */}
            <Link
              href="/kontak"
              className={`rounded-lg px-4 py-2.5 text-[13px] font-medium transition ${
                isActive("/kontak")
                  ? "text-blue-600"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Kontak
            </Link>

          </div>

          {/* MOBILE BUTTON */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/15 bg-white/60 text-slate-900 transition hover:border-blue-600/30 hover:bg-blue-50 lg:hidden"
          >
            {mobileOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>

        </div>

        {/* MOBILE NAVIGATION */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${
            mobileOpen
              ? "max-h-[800px] border-t border-slate-200 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="space-y-1 p-4">

            {/* MOBILE BERANDA */}
            <Link
              href="/"
              onClick={closeMobile}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive("/")
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Beranda
            </Link>

            {/* MOBILE TENTANG */}
            <Link
              href="/tentang"
              onClick={closeMobile}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive("/tentang")
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Tentang
            </Link>

            {/* MOBILE INFORMASI */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setInformationOpen(!informationOpen)
                }
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Informasi

                <ChevronDown
                  size={17}
                  className={`transition-transform ${
                    informationOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`grid overflow-hidden transition-all duration-300 ${
                  informationOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-4 space-y-1 border-l border-blue-600/30 py-2 pl-4">

                    {informationMenus.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeMobile}
                        className={`block rounded-lg px-3 py-2.5 text-xs transition ${
                          isActive(item.href)
                            ? "bg-blue-50 text-blue-600"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        {item.title}
                      </Link>
                    ))}

                  </div>
                </div>
              </div>
            </div>

            {/* MOBILE MEDSOS */}
            <div>
              <button
                type="button"
                onClick={() => setSocialOpen(!socialOpen)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Medsos

                <ChevronDown
                  size={17}
                  className={`transition-transform ${
                    socialOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`grid overflow-hidden transition-all duration-300 ${
                  socialOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-4 space-y-1 border-l border-blue-600/30 py-2 pl-4">

                    {socialMenus.map((item) => (
                      <a
                        key={item.title}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMobile}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-slate-600 transition hover:bg-slate-100 hover:text-blue-600"
                      >
                        <FontAwesomeIcon
                          icon={item.icon}
                          className={`${item.color} text-base`}
                        />

                        {item.title}
                      </a>
                    ))}

                  </div>
                </div>
              </div>
            </div>

            {/* MOBILE KONTAK */}
            <Link
              href="/kontak"
              onClick={closeMobile}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive("/kontak")
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Kontak
            </Link>

          </div>
        </div>

      </nav>
    </header>
  );
}