import { Link } from "@tanstack/react-router";
import { artikelTerkait } from "@/data/artikel-terkait";

/** Daftar panduan blog yang relevan dengan halaman layanan/area (tautan internal untuk pembaca & crawler). */
export function ArtikelTerkait({ halaman, judul = "Panduan terkait" }: { halaman: string; judul?: string }) {
  const daftar = artikelTerkait[halaman];
  if (!daftar?.length) return null;
  return (
    <section className="border-t border-border py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold">{judul}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {daftar.map((a) => (
            <li key={a.slug}>
              <Link to="/blog/$slug" params={{ slug: a.slug }} className="block rounded-xl border border-border bg-background p-4 text-sm font-medium hover:border-primary hover:text-primary">
                {a.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
