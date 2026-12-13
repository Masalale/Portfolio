import type { ImageMetadata } from "astro";
import nycImage from "@/assets/projects/nyc-urban-mobility.png";
import mobileMoneyImage from "@/assets/projects/mobile-money.png";
import votingSystemImage from "@/assets/projects/voting-system.png";
import braniacsImage from "@/assets/projects/braniacs-website.png";
import nalaImage from "@/assets/projects/nala-ecommerce.png";
import momentumImage from "@/assets/projects/momentum-collective.png";
import nalaWhy from "@/assets/projects/gallery/nala-why.jpg";
import nalaStory from "@/assets/projects/gallery/nala-story.jpg";
import nalaProcess from "@/assets/projects/gallery/nala-process.jpg";
import nalaShop from "@/assets/projects/gallery/nala-shop.jpg";
import braniacsChallenges from "@/assets/projects/gallery/braniacs-challenges.jpg";
import momentumAbout from "@/assets/projects/gallery/momentum-about.jpg";
import momentumServices from "@/assets/projects/gallery/momentum-services.jpg";
import momentumCourses from "@/assets/projects/gallery/momentum-courses.jpg";
import momentumApps from "@/assets/projects/gallery/momentum-apps.jpg";
import nycDashboard from "@/assets/projects/gallery/nyc-dashboard.jpg";
import nycTime from "@/assets/projects/gallery/nyc-time.jpg";
import nycPassengers from "@/assets/projects/gallery/nyc-passengers.jpg";
import nycPickups from "@/assets/projects/gallery/nyc-pickups.jpg";
import momoApiTest from "@/assets/projects/gallery/momo-api-test.jpg";
import voteResults from "@/assets/projects/gallery/vote-results.jpg";
import voteAdmin from "@/assets/projects/gallery/vote-admin.jpg";
import voteBallot from "@/assets/projects/gallery/vote-vote.jpg";
import voteCreate from "@/assets/projects/gallery/vote-create.jpg";

export interface Technology {
  name: string;
  icon: string;
}

export interface Project {
  title: string;
  slug: string;
  description: string;
  category: "Full-Stack" | "Frontend" | "Backend" | "DevOps";
  image: ImageMetadata;
  /** Extra screenshots shown in the project view, after the main image */
  gallery?: ImageMetadata[];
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
    gallery: [nalaWhy, nalaStory, nalaProcess, nalaShop],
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
    gallery: [momentumAbout, momentumServices, momentumCourses, momentumApps],
    technologies: [
      { name: "Astro", icon: "Rocket" },
      { name: "GSAP", icon: "Zap" },
      { name: "Lenis", icon: "Move" },
      { name: "Tailwind", icon: "Wind" },
    ],
    live: "https://momentum-collective.stud10.workers.dev",
  },
  {
    title: "NYC Urban Mobility Data Explorer",
    slug: "nyc-urban-mobility",
    description:
      "REST API over 1.4M+ NYC taxi trips, with Chart.js dashboards of peak times, popular routes and fares.",
    category: "Full-Stack",
    image: nycImage,
    gallery: [nycDashboard, nycTime, nycPassengers, nycPickups],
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
      "ETL pipeline turning mobile money SMS data into queryable records, served through a REST API.",
    category: "Full-Stack",
    image: mobileMoneyImage,
    gallery: [momoApiTest],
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
    gallery: [voteResults, voteAdmin, voteBallot, voteCreate],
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
    gallery: [braniacsChallenges],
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
