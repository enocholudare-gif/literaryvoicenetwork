import type { Book } from "@/lib/db/types";

/**
 * Returns true if a book/catalog record represents an Award entry
 * (e.g. Jeff Schmidt's award or any item tagged with genre/section "Award").
 */
export function isAwardBook(
  book: Partial<Book> & { section?: string; author?: string }
): boolean {
  const genre = (book.genre || "").trim().toLowerCase();
  const section = (book.section || "").trim().toLowerCase();
  const secondary = Array.isArray(book.secondary_genres)
    ? book.secondary_genres.map((g) =>
        typeof g === "string" ? g.trim().toLowerCase() : ""
      )
    : [];

  if (
    genre === "award" ||
    genre === "awards" ||
    section === "award" ||
    section === "awards" ||
    secondary.some((g) => g === "award" || g === "awards")
  ) {
    return true;
  }

  const haystack = [
    book.title,
    book.subtitle,
    book.author_name,
    book.author,
    book.description,
    book.slug,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes("jeff schmidt");
}
