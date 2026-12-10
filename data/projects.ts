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
  longDescription: string;
  category: "Full-Stack" | "Frontend" | "Backend" | "DevOps";
  image: string | StaticImageData;
  technologies: Technology[];
  skills: string[];
  github?: string;
  live?: string;
  projectIcon: string;
}

export const projects: Project[] = [
  {
    title: "Natures Lather (NALA) E-Commerce",
    slug: "nala-ecommerce",
    description:
      "E-commerce site for an organic soap business. Convex runs orders in real time and sends each one to WhatsApp.",
    longDescription: `A complete e-commerce platform built for a local organic soap business. Features a Convex real-time backend for inventory and order management, responsive product browsing, cart functionality, and automated WhatsApp order notifications that send formatted order details directly to the business owner.

Built with Next.js and Tailwind CSS for a polished mobile-first shopping experience. The Convex backend provides real-time data synchronization and serverless order processing without traditional API infrastructure.`,
    category: "Full-Stack",
    image: nalaImage,
    projectIcon: "ShoppingCart",
    technologies: [
      { name: "Next.js", icon: "Layers" },
      { name: "TypeScript", icon: "FileJson" },
      { name: "Tailwind", icon: "Wind" },
      { name: "Convex", icon: "Database" },
    ],
    skills: ["Frontend Development", "Backend Development", "E-Commerce", "Real-time Systems"],
    github: "https://github.com/Masalale/nala",
    live: "https://nalather.vercel.app",
  },
  {
    title: "Momentum Collective Corporate Site",
    slug: "momentum-collective",
    description:
      "8-page corporate site with scroll-triggered animation and smooth scrolling, replacing an outdated codebase.",
    longDescription: `A modern corporate marketing website for Momentum Collective, replacing an outdated codebase. Built with Astro for zero-JS-by-default performance, enhanced with GSAP for scroll-triggered animations and Lenis for buttery smooth scrolling.

The 8-page site features a polished dark theme, animated page transitions, responsive layouts, and optimized asset loading. Migrated the business from a legacy site to a high-performance static build deployed on Vercel.`,
    category: "Frontend",
    image: momentumImage,
    projectIcon: "Building2",
    technologies: [
      { name: "Astro", icon: "Rocket" },
      { name: "GSAP", icon: "Zap" },
      { name: "Lenis", icon: "Move" },
      { name: "Tailwind", icon: "Wind" },
    ],
    skills: ["Frontend Development", "Animation", "Performance Optimization", "UI/UX"],
    live: "https://momentumcollective.info",
  },
  {
    title: "NYC Urban Mobility Data Explorer",
    slug: "nyc-urban-mobility",
    description:
      "REST API over 1.4M+ NYC taxi trips, with Chart.js dashboards of peak times, popular routes and fares.",
    longDescription: `A comprehensive data analysis platform that processes over 1.4 million NYC taxi trip records. The application features a Flask-based REST API with normalized SQLite database design, implementing efficient query patterns for real-time data exploration.

Key features include interactive map visualizations, statistical dashboards, and filtering capabilities for temporal and spatial analysis. The project demonstrates proficiency in ETL pipelines, database optimization, and creating intuitive data exploration interfaces.`,
    category: "Full-Stack",
    image: nycImage,
    projectIcon: "MapPin",
    technologies: [
      { name: "Python", icon: "Code2" },
      { name: "Flask", icon: "FlaskConical" },
      { name: "SQLite", icon: "Database" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "Chart.js", icon: "BarChart3" },
    ],
    skills: ["Backend Development", "Database Design", "Data Visualization", "REST API Development"],
    github: "https://github.com/Masalale/urban_mobility_data_explorer",
  },
  {
    title: "Mobile Money Transaction Processor",
    slug: "mobile-money",
    description:
      "ETL pipeline turning mobile money SMS data into queryable records, with a spending dashboard by category and time.",
    longDescription: `An enterprise-grade application designed to process and analyze mobile money transaction data extracted from SMS messages. The system implements a robust ETL pipeline that parses unstructured SMS data into structured transaction records.

Features include automated data extraction, transaction categorization, spending analytics, and a responsive dashboard for financial insights. The project showcases skills in data engineering, financial technology, and building scalable web applications.`,
    category: "Full-Stack",
    image: mobileMoneyImage,
    projectIcon: "Wallet",
    technologies: [
      { name: "Python", icon: "Code2" },
      { name: "Flask", icon: "FlaskConical" },
      { name: "SQLite", icon: "Database" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "HTML/CSS", icon: "FileCode" },
    ],
    skills: ["Backend Development", "ETL Pipeline", "Data Processing", "FinTech Development"],
    github: "https://github.com/Masalale/group_3_project",
  },
  {
    title: "Quick Open Vote System",
    slug: "voting-system",
    description:
      "Team-built voting platform with JWT auth, email verification, live WebSocket results and an admin dashboard.",
    longDescription: `A robust, production-ready electronic voting platform supporting multiple voting modes including authenticated email-based voting and casual polling. The system features real-time vote counting, fraud prevention measures, and a comprehensive administrative dashboard.

Built with React frontend and Node.js/Express backend, the application demonstrates full-stack development capabilities, user authentication systems, and real-time data synchronization across clients.`,
    category: "Full-Stack",
    image: votingSystemImage,
    projectIcon: "Vote",
    technologies: [
      { name: "Node.js", icon: "Server" },
      { name: "Express", icon: "Zap" },
      { name: "SQLite", icon: "Database" },
      { name: "React", icon: "Atom" },
    ],
    skills: ["Frontend Development", "Backend Development", "User Authentication", "Real-time Systems"],
    github: "https://github.com/MichaelAngelo-11/Quick-Open-Vote-system",
  },
  {
    title: "The Braniacs Community Website",
    slug: "braniacs-website",
    description:
      "Responsive, mobile-first community site for a youth empowerment initiative, deployed on Vercel.",
    longDescription: `A fully responsive community website for The Braniacs, a youth empowerment initiative focused on job creation and community development through art and culture. The site features modern design principles, mobile-first approach, and accessibility considerations.

Built with Tailwind CSS for styling, the project showcases frontend development skills including responsive layouts, interactive components, and deployment to production hosting.`,
    category: "Frontend",
    image: braniacsImage,
    projectIcon: "Users",
    technologies: [
      { name: "HTML", icon: "FileCode" },
      { name: "CSS", icon: "Palette" },
      { name: "JavaScript", icon: "FileJson" },
      { name: "Tailwind", icon: "Wind" },
    ],
    skills: ["Frontend Development", "Responsive Design", "UI/UX", "CSS Architecture"],
    github: "https://github.com/Masalale/the_braniacs",
    live: "https://the-braniacs.vercel.app/",
  },
];
