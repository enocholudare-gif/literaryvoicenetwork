import React from "react";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { syncCloudBooksToLocalDb } from "@/lib/db/pg-sync";
import { listPublicBooks } from "@/lib/services/publishing";
import { AwardShowcaseClient } from "@/components/awards/AwardShowcaseClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: "Award | Literary Voices Network",
  description:
    "Featured literary awards and honours presented in full landscape detail on Literary Voices Network.",
};

export default async function AwardPage() {
  await syncCloudBooksToLocalDb(true);
  const { items: allBooks } = listPublicBooks({ pageSize: 100 });

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#060606] text-[#FAF8F3] py-20 border-b border-[#D4AF37]/30">
        <div className="absolute right-0 top-0 size-[32rem] rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <span className="animate-hero-1 inline-flex items-center gap-2 rounded-full bg-gold-gradient px-3.5 py-1 text-[10px] uppercase tracking-[0.2em] font-bold text-[#050505]">
            <Award className="size-3.5" />
            Featured Award
          </span>
          <h1 className="animate-hero-2 font-serif-display text-4xl sm:text-6xl font-bold leading-tight max-w-4xl">
            Award &amp;{" "}
            <span className="text-gold-shimmer italic font-normal">
              Distinction
            </span>
          </h1>
          <p className="animate-hero-3 text-base sm:text-lg text-[#FAF8F3]/80 leading-relaxed max-w-3xl">
            Celebrating distinguished literary honours and certificates —
            presented in full landscape format so every detail is visible.
          </p>
        </div>
      </section>

      {/* Landscape Award Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <AwardShowcaseClient initialBooks={allBooks} />

        <div className="mt-12 flex justify-center">
          <Link
            href="/awards"
            className="inline-flex items-center gap-2 rounded-full bg-[#080808] border border-[#D4AF37]/40 px-6 py-3 text-xs font-bold text-[#F7DF8B] hover:border-[#F7DF8B] transition-all"
          >
            View Annual Awards &amp; Recognition
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
