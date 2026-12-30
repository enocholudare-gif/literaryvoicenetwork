import type { Book } from "./db/types";

// Older browser sessions may still have listings that the server archived.
export function readCachedBooks(): Book[] {
  try {
    const entries = JSON.parse(localStorage.getItem("lvn_custom_published_books") || "[]");
    if (!Array.isArray(entries)) return [];
    return entries.filter(entry => {
      if (!entry || typeof entry.title !== "string") return false;
      const identity = [entry.author_slug, entry.author_name, entry.authorName, entry.author,
        entry.cover_url, entry.coverUrl, entry.retailer_links, entry.retailerLinks];
      return !/glow[- ]?beauty[- ]?case|0786\/0879\/3934\//i.test(JSON.stringify(identity));
    });
  } catch {
    return [];
  }
}
