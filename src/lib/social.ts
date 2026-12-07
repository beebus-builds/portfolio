import type { IconProps } from "@/components/icons";
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  TelegramIcon,
  WhatsAppIcon,
  XIcon,
  YouTubeIcon,
} from "@/components/icons";

/**
 * Every way to reach Bibash, in one list.
 *
 * ── Adding a profile ──────────────────────────────────────────────────────
 * Fill in the `handle` below and that is the whole job. The icon appears in
 * the header, the footer, the contact page and the home page, and the URL is
 * added to the JSON-LD `sameAs` list automatically.
 *
 * A profile with `handle: null` is switched off and renders nowhere. They are
 * listed rather than deleted so it is obvious what can be turned on, and so
 * nobody has to guess the URL format for a platform later.
 *
 * Nothing here is invented. A handle only goes in this file if it has been
 * confirmed — linking to the wrong account is worse than linking to none,
 * because it hands a stranger's profile to everyone who visits, and the
 * `sameAs` list below is a claim to search engines that these accounts are
 * the same person.
 */

export interface SocialLink {
  /** Stable key, also used as the React key. */
  id: string;
  /** The accessible name. Screen readers announce this, so it is a real name. */
  label: string;
  /** The account itself — null means "not set up yet", and it is skipped. */
  handle: string | null;
  /** Builds the full URL from the handle. */
  url: (handle: string) => string;
  /** What the visitor sees next to the icon in list form. */
  display: (handle: string) => string;
  /** Why someone would click this one rather than another. */
  note: string;
  icon: (props: IconProps) => React.ReactElement;
  /**
   * Whether this counts as proof of identity for search engines. Email and
   * chat links are ways to reach a person, not profiles that identify them,
   * so they stay out of `sameAs`.
   */
  sameAs: boolean;
  /**
   * An opening line for chat channels that support one. Same reasoning as the
   * email buttons: the blank message is the thing that stops people, so the
   * first sentence is already written and they only have to finish it.
   */
  prefill?: string;
}

export const socials: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "beebus-builds",
    url: (h) => `https://github.com/${h}`,
    display: (h) => `github.com/${h}`,
    note: "The code behind most of the projects on this site",
    icon: GitHubIcon,
    sameAs: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "bibashpoudel",
    url: (h) => `https://www.linkedin.com/in/${h}`,
    display: (h) => `linkedin.com/in/${h}`,
    note: "Work history, and where recruiters usually find me",
    icon: LinkedInIcon,
    sameAs: true,
  },

  // ── Not set up yet ──────────────────────────────────────────────────────
  // Put the handle in and the icon turns on everywhere. No other edits.
  {
    id: "x",
    label: "X",
    handle: null, // e.g. "bibashpoudel"
    url: (h) => `https://x.com/${h}`,
    display: (h) => `x.com/${h}`,
    note: "Short notes about what I am building",
    icon: XIcon,
    sameAs: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: null, // e.g. "bibashpoudel"
    url: (h) => `https://instagram.com/${h}`,
    display: (h) => `instagram.com/${h}`,
    note: "The less technical half of my life",
    icon: InstagramIcon,
    sameAs: true,
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: null, // e.g. "bibash.poudel"
    url: (h) => `https://facebook.com/${h}`,
    display: (h) => `facebook.com/${h}`,
    note: "Where most people in Nepal find me",
    icon: FacebookIcon,
    sameAs: true,
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: null, // e.g. "@bibashpoudel"
    url: (h) => `https://youtube.com/${h}`,
    display: (h) => `youtube.com/${h}`,
    note: "Things I have explained out loud",
    icon: YouTubeIcon,
    sameAs: true,
  },

  // ── Instant channels ────────────────────────────────────────────────────
  // These open a conversation rather than a profile, so they are not proof
  // of identity and are kept out of `sameAs`.
  {
    id: "whatsapp",
    label: "WhatsApp",
    // Full international number, digits only, no + or spaces.
    // 977 is Nepal's country code; 9810930681 is the mobile number.
    handle: "9779810930681",
    url: (h) => `https://wa.me/${h}`,
    display: () => "Message me on WhatsApp",
    note: "Fastest for a quick question",
    icon: WhatsAppIcon,
    sameAs: false,
    prefill: "Hi Bibash — I found you through your site. ",
  },
  {
    id: "telegram",
    label: "Telegram",
    handle: null, // e.g. "bibashpoudel"
    url: (h) => `https://t.me/${h}`,
    display: (h) => `t.me/${h}`,
    note: "If you would rather not use email",
    icon: TelegramIcon,
    sameAs: false,
    prefill: "Hi Bibash — I found you through your site. ",
  },
];

/** A social link whose handle is filled in, with its URL already resolved. */
export interface ResolvedSocial {
  id: string;
  label: string;
  href: string;
  display: string;
  note: string;
  icon: (props: IconProps) => React.ReactElement;
}

/** Only the profiles that actually exist, ready to render. */
export const activeSocials: ResolvedSocial[] = socials
  .filter((social): social is SocialLink & { handle: string } => Boolean(social.handle))
  .map((social) => ({
    id: social.id,
    label: social.label,
    href: social.prefill
      ? `${social.url(social.handle)}?text=${encodeURIComponent(social.prefill)}`
      : social.url(social.handle),
    display: social.display(social.handle),
    note: social.note,
    icon: social.icon,
  }));

/** The instant-messaging channels, if any are configured. */
export const chatSocials = activeSocials.filter((social) =>
  ["whatsapp", "telegram"].includes(social.id),
);

/** The single fastest channel, if one exists — WhatsApp first, else Telegram. */
export const primaryChat =
  chatSocials.find((social) => social.id === "whatsapp") ?? chatSocials[0] ?? null;

/** The profile URLs that identify the same person, for JSON-LD `sameAs`. */
export const sameAsUrls: string[] = socials
  .filter((social) => social.sameAs && social.handle)
  .map((social) => social.url(social.handle!));

export { MailIcon };
