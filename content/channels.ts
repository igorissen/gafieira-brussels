export type ChannelId = "whatsapp" | "signal" | "telegram" | "email";

export interface Channel {
  id: ChannelId;
  /** Proper noun or address; identical in both locales. */
  label: string;
  href: string;
  external: boolean;
}

/** One ordered list shared by both locales; order is editorial, not alphabetical. */
export const CHANNELS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: "https://chat.whatsapp.com/DmPFLkaVQ9I8sKSgN5ubk8",
    external: true,
  },
  {
    id: "signal",
    label: "Signal",
    href: "https://signal.group/#CjQKIKOscpC7Owx1Hc1eXtk5bZ2TJc26-mouiiaGZOnpN02xEhAUjv5qOMR0dB6Zx5t2DRTk",
    external: true,
  },
  {
    id: "telegram",
    label: "Telegram",
    href: "https://t.me/sambacana",
    external: true,
  },
  {
    id: "email",
    label: "info@gafieira.brussels",
    href: "mailto:info@gafieira.brussels",
    external: false,
  },
] as const satisfies readonly Channel[];
