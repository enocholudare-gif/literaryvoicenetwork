"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { BookCard } from "@/components/ui/Cards";
import { isAwardBook } from "@/lib/awards";
import type { Book } from "@/lib/db/types";

export function BooksCatalogGrid({ initialBooks = [] }: { initialBooks?: Book[] }) {
  const [books, setBooks] = useState<Book[]>(() =>
    initialBooks.filter((b) => !isAwardBook(b))
  );

  useEffect(() => {
    const syncBooks = () => {
      let merged = initialBooks.filter((b) => !isAwardBook(b));
      try {
        const stored: any[] = JSON.parse(
          localStorage.getItem("lvn_custom_published_books") || "[]"
        ).filter((b: any) => !isAwardBook(b));
        if (stored.length > 0) {
          merged = [
            ...stored,
            ...merged.filter(
              (m) =>
                !stored.some(
                  (c) => c.id === m.id || c.title.toLowerCase() === m.title.toLowerCase()
                )
            ),
          ];
        }
      } catch {}
      setBooks(merged);
    };

    syncBooks();
    window.addEventListener("lvn-book-published", syncBooks);
    window.addEventListener("storage", syncBooks);
    return () => {
      window.removeEventListener("lvn-book-published", syncBooks);
      window.removeEventListener("storage", syncBooks);
    };
  }, [initialBooks]);

  if (books.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-[#080808]/10 p-12 text-center space-y-3">
        <BookOpen className="w-10 h-10 text-[#D4AF37] mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-[#080808]">
          No matching books found
        </h2>
        <p className="text-sm text-[#080808]/70 max-w-md mx-auto">
          Try clearing your search query or selecting a broader literary genre.
        </p>
        <div className="pt-2">
          <Link
            href="/books"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-[#080808] text-white text-xs font-semibold"
          >
            View All Published Books
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

