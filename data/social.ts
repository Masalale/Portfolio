import { Mail, Linkedin, Github, FileText, LucideIcon } from "lucide-react";

// basePath only applies in production (GitHub Pages under /Portfolio)
const basePath = process.env.NODE_ENV === "production" ? "/Portfolio" : "";

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
}

export const socialLinks: SocialLink[] = [
  {
    label: "Email",
    href: "mailto:c.chomba@alustudent.com",
    icon: Mail,
    external: false,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/clarenchomba",
    icon: Linkedin,
    external: true,
  },
  {
    label: "GitHub",
    href: "https://github.com/Masalale",
    icon: Github,
    external: true,
  },
  {
    label: "CV",
    href: `${basePath}/Clarence_Chomba_CV.pdf`,
    icon: FileText,
    external: true,
  },
];
