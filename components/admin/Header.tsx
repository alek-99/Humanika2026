"use client";

import { Menu, Search, Bell, ExternalLink } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  onOpenSidebar: () => void;
}

export default function Header({ onOpenSidebar }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      {/* Kiri: Tombol Menu Mobile & Search Bar */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Buka Sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari artikel, tag, atau penulis..."
            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-4 pl-9 text-sm text-slate-700 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none md:w-80"
          />
        </div>
      </div>

      {/* Kanan: Lihat Website, Notifikasi & Profil */}
      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          href="/"
          target="_blank"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:flex"
        >
          <span>Lihat Situs</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-600" />
        </button>

        <div className="h-6 w-px bg-slate-200" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
            AD
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm leading-none font-medium text-slate-700">
              Admin Editor
            </p>
            <p className="mt-1 text-xs text-slate-500">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}