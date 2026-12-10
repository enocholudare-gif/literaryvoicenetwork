"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, ExternalLink, Sparkles, Trophy } from "lucide-react";
import { isAwardBook } from "@/lib/awards";
import type { Book } from "@/lib/db/types";

export function AwardShowcaseClient({ initialBooks }: { initialBooks: Book[] }) {
  const [awardItems, setAwardItems] = useState<Book[]>(() =>
    initialBooks.filter((b) => isAwardBook(b))
  );

  useEffect(() => {
    const syncAwards = async () => {
      let dIds: string[] = [];
      try {
        dIds = JSON.parse(localStorage.getItem("lvn_deleted_book_ids") || "[]");
      } catch {}

      let merged: Book[] = [...initialBooks];
      try {
        const res = await fetch(
          `/api/publishing?scope=public-books&pageSize=100&_t=${Date.now()}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
          merged = data.items;
        }
      } catch {}

      try {
        const stored: Book[] = JSON.parse(
          localStorage.getItem("lvn_custom_published_books") || "[]"
        );
        if (stored.length > 0) {
          merged = [
            ...stored,
            ...merged.filter(
              (m) =>
                !stored.some(
                  (c) =>
                    c.id === m.id ||
                    (c.title && m.title && c.title.toLowerCase() === m.title.toLowerCase())
                )
            ),
          ];
        }
      } catch {}

      const filtered = merged.filter(
        (b) =>
          isAwardBook(b) &&
          !dIds.includes(b.id) &&
          !(b.slug && dIds.includes(b.slug)) &&
          !(b.title && dIds.includes(b.title.toLowerCase()))
      );

      setAwardItems(filtered);
    };

    syncAwards();
    window.addEventListener("lvn-book-published", syncAwards);
    window.addEventListener("storage", syncAwards);
    window.addEventListener("focus", syncAwards);
    return () => {
      window.removeEventListener("lvn-book-published", syncAwards);
      window.removeEventListener("storage", syncAwards);
      window.removeEventListener("focus", syncAwards);
    };
  }, [initialBooks]);

  if (awardItems.length === 0) {
    return (
      <div className="rounded-3xl bg-[#080808] text-[#FAF8F3] border border-[#D4AF37]/40 p-10 sm:p-14 text-center space-y-5 shadow-2xl">
        <div className="size-16 rounded-2xl bg-gold-gradient flex items-center justify-center text-[#050505] mx-auto shadow-lg">
          <Trophy className="size-8" />
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
            Featured Recognition
          </p>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold">
            Award Showcase
          </h2>
          <p className="text-sm text-[#FAF8F3]/75 leading-relaxed">
            Honoured awards — including Jeff Schmidt&apos;s recognition — appear
            here in full landscape view so every detail is visible edge to edge.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/awards"
            className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-xs font-bold text-[#050505] hover:brightness-110 transition-all"
          >
            <Award className="size-4" />
            View Annual Honours
          </Link>
          <Link
            href="/books"
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 px-6 py-3 text-xs font-bold text-[#F7DF8B] hover:bg-[#D4AF37]/10 transition-all"
          >
            Browse Books
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {awardItems.map((award) => {
        const cover =
          award.cover_url ||
          (award as unknown as { cover_image_url?: string }).cover_image_url ||
          "";
        const buyUrl =
          award.retailer_links?.amazon ||
          award.retailer_links?.bookshop ||
          award.retailer_links?.publisherDirect;

        return (
          <article
            key={award.id}
            className="rounded-3xl bg-[#080808] text-[#FAF8F3] border-2 border-[#D4AF37]/50 p-5 sm:p-8 lg:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.65)] space-y-6"
          >
            {/* Header badge row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#050505]">
                <Trophy className="size-3.5" />
                Official Award
              </span>
              {award.publication_date && (
                <span className="rounded-full bg-white/5 border border-[#D4AF37]/35 px-3.5 py-1 text-xs font-semibold text-[#F7DF8B]">
                  {award.publication_date}
                </span>
              )}
            </div>

            {/* Full-detail Landscape Image Frame */}
            {cover && (
              <div className="w-full rounded-2xl overflow-hidden bg-[#040404] border border-[#D4AF37]/40 p-2 sm:p-4 shadow-inner">
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center">
                  <img
                    src={cover}
                    alt={`${award.title}${award.author_name ? ` — ${award.author_name}` : ""}`}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* Award Details */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2 border-t border-white/10">
              <div className="space-y-2 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37] inline-flex items-center gap-1.5">
                  <Sparkles className="size-3.5" />
                  {award.author_name || "Jeff Schmidt"}
                </p>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#FAF8F3]">
                  {award.title}
                </h2>
                {award.subtitle && (
                  <p className="text-sm font-medium text-[#F7DF8B]">
                    {award.subtitle}
                  </p>
                )}
                {award.description && (
                  <p className="text-sm text-[#FAF8F3]/80 leading-relaxed pt-1">
                    {award.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {award.slug && (
                  <Link
                    href={`/books/${award.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-xs font-bold text-[#050505] hover:brightness-110 transition-all shadow-md"
                  >
                    View Full Details
                  </Link>
                )}
                {buyUrl && (
                  <a
                    href={buyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 px-5 py-3 text-xs font-bold text-[#F7DF8B] hover:bg-[#D4AF37]/10 transition-all"
                  >
                    Learn More <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
