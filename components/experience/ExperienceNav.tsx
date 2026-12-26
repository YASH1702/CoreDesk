"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Calendar, ShieldCheck, ArrowRight } from "lucide-react";
import { MagneticWrapper } from "@/components/shared/MagneticWrapper";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function ExperienceNav() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 sm:px-10 h-16 bg-[#DED9D0]/80 dark:bg-[#18120D]/85 backdrop-blur-xl border-b border-[#C8C1B4]/40 dark:border-[#37261A]/60 transition-all duration-300"
    >
      {/* Brand Mark */}
      <Link href="/" className="flex items-center gap-2.5 group cursor-pointer" title="CoreDesk">
        <div className="w-8 h-8 rounded-xl bg-[#37261A] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#18120D] flex items-center justify-center shadow-[0_4px_12px_rgba(55,38,26,0.3)] group-hover:scale-105 transition-transform duration-200">
          <Sparkles className="w-4 h-4" />
        </div>
        <span className="text-base font-extrabold tracking-tight text-[#1E1E1E] dark:text-[#F5F2EB]">
          Core<span className="text-[#37261A] dark:text-[#8AA2BA]">Desk</span>
        </span>
        <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F2EB]/70 dark:bg-[#251D16]/80 backdrop-blur-md text-[#37261A] dark:text-[#8AA2BA] border border-[#C8C1B4]/70 dark:border-[#37261A]/80">
          OS v2.0
        </span>
      </Link>

      {/* Primary Navigation Shortcuts */}
      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          href="/book"
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#5D554A] dark:text-[#AAA194] hover:text-[#37261A] dark:hover:text-[#F5F2EB] px-3 py-2 rounded-xl transition-colors"
        >
          <Calendar className="w-3.5 h-3.5 text-[#37261A] dark:text-[#8AA2BA]" />
          <span>Live Booking</span>
        </Link>

        <Link
          href="/dashboard/admin"
          className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#5D554A] dark:text-[#AAA194] hover:text-[#37261A] dark:hover:text-[#F5F2EB] px-3 py-2 rounded-xl transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#5D554A]" />
          <span>Admin Console</span>
        </Link>

        {/* Lighting Mode Switcher (Day Khadi vs Espresso Noir) */}
        <ThemeToggle />

        <MagneticWrapper strength={0.3} radius={35}>
          <Link
            href="/login"
            className="px-4 py-2 rounded-full text-xs font-bold text-[#1E1E1E] dark:text-[#F5F2EB] bg-[#FAF8F5]/70 dark:bg-[#251D16]/80 hover:bg-[#FAF8F5]/95 dark:hover:bg-[#37261A] backdrop-blur-2xl border-2 border-[#37261A]/35 dark:border-[#8AA2BA]/40 hover:border-[#37261A] dark:hover:border-[#8AA2BA] shadow-sm transition-all duration-200 cursor-pointer block"
          >
            Sign In
          </Link>
        </MagneticWrapper>

        <MagneticWrapper strength={0.3} radius={35}>
          <Link
            href="/book"
            className="px-4 sm:px-5 py-2 rounded-full bg-[#37261A]/85 hover:bg-[#37261A] backdrop-blur-2xl border-2 border-[#37261A]/70 hover:border-[#37261A] text-[#F5F2EB] text-xs font-bold shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_4px_15px_rgba(55,38,26,0.25)] transition-all duration-200 flex items-center gap-1.5 group cursor-pointer"
          >
            <span>Book Demo</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </MagneticWrapper>
      </div>
    </header>
  );
}
