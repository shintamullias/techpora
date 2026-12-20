import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { posts } from "@/data/blog";
import { areas } from "@/data/areas";

const BASE_URL = "https://techpora.id";


interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Perbarui saat halaman layanan/area diubah isinya supaya Google merayapi ulang.
const HALAMAN_DIPERBARUI = "2026-12-16";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0", lastmod: HALAMAN_DIPERBARUI },
          { path: "/sewa-laptop-jakarta", changefreq: "weekly", priority: "0.95", lastmod: HALAMAN_DIPERBARUI },
          { path: "/rental-laptop-jakarta", changefreq: "weekly", priority: "0.9", lastmod: HALAMAN_DIPERBARUI },
          { path: "/sewa-macbook", changefreq: "monthly", priority: "0.8", lastmod: HALAMAN_DIPERBARUI },
          { path: "/sewa-printer-jakarta", changefreq: "monthly", priority: "0.8", lastmod: HALAMAN_DIPERBARUI },
          { path: "/sewa-proyektor-jakarta", changefreq: "monthly", priority: "0.8", lastmod: HALAMAN_DIPERBARUI },
          { path: "/harga-sewa-laptop", changefreq: "weekly", priority: "0.9", lastmod: "2026-12-20" },
          { path: "/blog", changefreq: "weekly", priority: "0.8" },
          ...areas.map<SitemapEntry>((a) => ({
            path: `/${a.slug}`,
            changefreq: "monthly",
            priority: "0.7",
            lastmod: HALAMAN_DIPERBARUI,
          })),
          ...posts.map<SitemapEntry>((p) => ({
            path: `/blog/${p.slug}`,
            lastmod: p.updated ?? p.date,
            changefreq: "monthly",
            priority: "0.6",
          })),
        ];


        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
