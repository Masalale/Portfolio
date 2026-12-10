import type { StaticImageData } from "next/image";
import nycImage from "@/public/projects/nyc-urban-mobility.png";
import mobileMoneyImage from "@/public/projects/mobile-money.png";
import votingSystemImage from "@/public/projects/voting-system.png";
import braniacsImage from "@/public/projects/braniacs-website.png";
import nalaImage from "@/public/projects/nala-ecommerce.png";
import momentumImage from "@/public/projects/momentum-collective.png";

export interface Technology {
  name: string;
  icon: string;
}

export interface Project {
  title: string;
  slug: string;
  description: string;
  category: "Full-Stack" | "Frontend" | "Backend" | "DevOps";
  image: string | StaticImageData;
  technologies: Technology[];
  github?: string;
  live?: string;
}

export const projects: Project[] = [
  {
    title: "Natures Lather (NALA) E-Commerce",
    slug: "nala-ecommerce",
    description:
      "E-commerce site for an organic soap business. Convex runs orders in real time and sends each one to WhatsApp.",
    category: "Full-Stack",
    image: nalaImage,
    technologies: [
      { name: "Next.js", icon: "Layers" },
      { name: "TypeScript", icon: "FileJson" },
      { name: "Tailwind", icon: "Wind" },
      { name: "Convex", icon: "Database" },
    ],
    github: "https://github.com/Masalale/nala",
    live: "https://nalather.vercel.app",
  },
  {
    title: "Momentum Collective Corporate Site",
    slug: "momentum-collective",
    description:
      "8-page corporate site with scroll-triggered animation and smooth scrolling, replacing an outdated codebase.",
    category: "Frontend",
    image: momentumImage,
    technologies: [
      { name: "Astro", icon: "Rocket" },
      { name: "GSAP", icon: "Zap" },
      { name: "Lenis", icon: "Move" },
      { name: "Tailwind", icon: "Wind" },
    ],
    live: "https://momentumcollective.info",
  },
  {
    title: "NYC Urban Mobility Data Explorer",
    slug: "nyc-urban-mobility",
    description:
      "REST API over 1.4M+ NYC taxi trips, with Chart.js dashboards of peak times, popular routes and fares.",
    category: "Full-Stack",
    image: nycImage,
    technologies: [
      { name: "Python", icon: "Code2" },
      { name: "Flask", icon: "FlaskConical" },
      { name: "SQLite", icon: "Database" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "Chart.js", icon: "BarChart3" },
    ],
    github: "https://github.com/Masalale/urban_mobility_data_explorer",
  },
  {
    title: "Mobile Money Transaction Processor",
    slug: "mobile-money",
    description:
      "ETL pipeline turning mobile money SMS data into queryable records, with a spending dashboard by category and time.",
    category: "Full-Stack",
    image: mobileMoneyImage,
    technologies: [
      { name: "Python", icon: "Code2" },
      { name: "Flask", icon: "FlaskConical" },
      { name: "SQLite", icon: "Database" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "HTML/CSS", icon: "FileCode" },
    ],
    github: "https://github.com/Masalale/group_3_project",
  },
  {
    title: "Quick Open Vote System",
    slug: "voting-system",
    description:
      "Team-built voting platform with JWT auth, email verification, live WebSocket results and an admin dashboard.",
    category: "Full-Stack",
    image: votingSystemImage,
    technologies: [
      { name: "Node.js", icon: "Server" },
      { name: "Express", icon: "Zap" },
      { name: "SQLite", icon: "Database" },
      { name: "React", icon: "Atom" },
    ],
    github: "https://github.com/MichaelAngelo-11/Quick-Open-Vote-system",
  },
  {
    title: "The Braniacs Community Website",
    slug: "braniacs-website",
    description:
      "Responsive, mobile-first community site for a youth empowerment initiative, deployed on Vercel.",
    category: "Frontend",
    image: braniacsImage,
    technologies: [
      { name: "HTML", icon: "FileCode" },
      { name: "CSS", icon: "Palette" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "Tailwind", icon: "Wind" },
    ],
    github: "https://github.com/Masalale/the_braniacs",
    live: "https://the-braniacs.vercel.app/",
  },
];
