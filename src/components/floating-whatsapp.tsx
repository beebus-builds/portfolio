import { activeSocials } from "@/lib/social";

export function FloatingWhatsApp() {
  const whatsapp = activeSocials.find((social) => social.id === "whatsapp");

  if (!whatsapp) {
    return null;
  }

  const Icon = whatsapp.icon;

  return (
    <a
      href={whatsapp.href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Bibash on WhatsApp"
      // Carries the site's accent rather than WhatsApp's brand green. The
      // green is more instantly recognisable, but it is the one saturated
      // colour on the page that belongs to nobody else's palette, and the
      // glyph is distinctive enough to be read without it.
      className="floating-whatsapp group fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-void shadow-[0_6px_24px_rgba(7,6,10,0.6)] transition hover:scale-105 hover:bg-star focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:right-6 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
    >
      <Icon className="h-7 w-7" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-deep px-3 py-2 text-xs text-star opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        Message me on WhatsApp
      </span>
    </a>
  );
}
