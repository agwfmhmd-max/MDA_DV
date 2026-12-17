import {
  Facebook,
  Github,
  Globe2,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

/** Picks an icon from the admin-entered icon name (or, failing that, the platform name). */
export function socialIcon(icon: string | null | undefined, platform: string): LucideIcon {
  const key = (icon || platform).toLowerCase();
  if (key.includes("github")) return Github;
  if (key.includes("linkedin")) return Linkedin;
  if (key.includes("whatsapp")) return MessageCircle;
  if (key.includes("instagram")) return Instagram;
  if (key.includes("facebook")) return Facebook;
  if (key.includes("youtube")) return Youtube;
  if (key.includes("twitter") || key === "x" || key.includes("x.com")) return Twitter;
  if (key.includes("mail") || key.includes("email")) return Mail;
  return Globe2;
}
