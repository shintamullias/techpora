import { MessageCircle } from "lucide-react";

/** Tombol WhatsApp melayang untuk halaman artikel & area. */
export function WaMelayang({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
