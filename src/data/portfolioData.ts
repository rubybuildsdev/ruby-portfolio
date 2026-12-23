export interface Project {
  id: string;
  title: string;
  category: string;
  tagline?: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  figmaUrl?: string;
  demoUrl?: string;
  group?: 'web' | 'android' | 'design';
  image?: string;
  video?: string;
  badge?: string;
  highlight?: string;
  /** Defaults to true. Set false for a card that must not open details. */
  clickable?: boolean;
}

export interface Pillar {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  technologies: string[];
}

export interface CoreTechnology {
  name: string;
  role: string;
  accent: string;
}

// Single source for the core tech stack shown in the hero marquee.
// Icons are attached in TechMarqueeDivider; the terminal's grouped view
// (portfolioConfig.pillars below) intentionally keeps its own labels.
export const coreTechnologies: CoreTechnology[] = [
  { name: 'Next.js', role: 'Full-Stack React Apps', accent: '#000000' },
  { name: 'React', role: 'UI Components', accent: '#61DAFB' },
  { name: 'TypeScript', role: 'Type-Safe Code', accent: '#007ACC' },
  { name: 'Three.js', role: '3D Graphics', accent: '#000000' },
  { name: 'Gemini API', role: 'AI Integration', accent: '#5B76EC' },
  { name: 'Firebase', role: 'Auth & Realtime Data', accent: '#FFCA28' },
  { name: 'PHP', role: 'Backend & APIs', accent: '#777BB4' },
  { name: 'MySQL', role: 'Relational DB', accent: '#00618A' },
];

export const portfolioConfig = {
  name: "RUBY",
  tagline: "Full-Stack Developer building practical web apps, 3D simulations, and AI integrations.",
  githubUsername: "rubybuildsdev",
  githubUrl: "https://github.com/rubybuildsdev",
  email: "rubykln80@gmail.com",
  location: "Indonesia",

  hero: {
    badgeText: "CODE • SHIP • REFINE • REPEAT • ",
    heading1: "CODE",
    heading2: "LEARN",
    heading3: "REPEAT",
    card1: {
      tag: "Focus Stack",
      title: "React & Node.js",
      points: "Building daily"
    },
    card2: {
      handle: "rubybuildsdev",
      status: "Active contributor"
    }
  },

  pillars: [
    {
      id: "frontend",
      step: "PILLAR 01",
      title: "FRONTEND ENGINEERING",
      subtitle: "Responsive, type-safe interfaces in React and Three.js, built as small components.",
      technologies: ["React", "TypeScript", "Tailwind CSS", "Three.js", "Vite"]
    },
    {
      id: "backend",
      step: "PILLAR 02",
      title: "BACKEND SYSTEMS",
      subtitle: "RESTful APIs, relational schemas, and server runtimes for real data.",
      technologies: ["PHP Native", "Node.js", "Express.js", "MySQL", "PostgreSQL"]
    },
    {
      id: "tools",
      step: "PILLAR 03",
      title: "WORKFLOW & AI TOOLING",
      subtitle: "CLI tooling, Git workflows, and LLM APIs for practical automation.",
      technologies: ["Git", "GitHub", "Gemini API", "Linux / CLI", "Vercel"]
    }
  ],

  projects: [
{
      id: "voxa-studio",
      title: "Voxa Studio",
      category: "AI VIDEO PRODUCTION",
      group: "web",
      tagline: "AI Faceless Video Production Engine",
      description: "Full-stack AI studio for faceless video production: generates titles and scripts with Gemini, text-to-speech, transcription, and a live SSE pipeline, with a FastAPI backend and React studio UI.",
      tags: ["Python", "FastAPI", "React", "TypeScript", "Gemini API", "TTS"],
      githubUrl: "https://github.com/rubybuildsdev/voxa-studio",
      demoUrl: "",
      image: "/images/projects/voice-generator.webp",
      badge: "AI INTEGRATION",
      highlight: "Gemini Script + TTS Pipeline"
    },
{
      id: "ngocehin",
      title: "Ngocehin",
      category: "AI SPEAKING PRACTICE",
      group: "web",
      tagline: "Real-Time AI English Speaking Partner",
      description: "A mobile-first web app for practicing spoken English with a Gemini Live voice partner: real-time conversation with natural corrections, CEFR levels from A1 to C1, a post-session score report, a Leitner vocab bank, and speaking mini-games. Installable as a PWA.",
      tags: ["Next.js", "TypeScript", "Gemini Live API", "Tailwind CSS", "PWA"],
      githubUrl: "https://github.com/rubybuildsdev/ngocehin.ai",
      demoUrl: "https://ngocehin-ai.vercel.app",
      image: "/images/projects/ngocehin-cover-v2.webp",
      badge: "AI INTEGRATION",
      highlight: "Live Voice Conversation & CEFR Scoring"
    },
{
      id: "cube-solver",
      title: "CubeSolver 3D",
      category: "INTERACTIVE 3D",
      group: "web",
      tagline: "Interactive 3D Rubik's Cube Simulator & Solver",
      description: "A 3D cube simulation built with Three.js. It uses the Kociemba Two-Phase algorithm to find near-optimal solutions of around 20 moves.",
      tags: ["React", "Three.js", "Tailwind CSS", "Vite", "Vitest"],
      githubUrl: "https://github.com/rubybuildsdev/cube",
      demoUrl: "https://cubesolving.vercel.app",
      image: "/images/projects/cube-solver/poster.webp",
      video: "/images/projects/cube-solver/cube-solver.mp4",
      badge: "FEATURED",
      highlight: "Kociemba Two-Phase Algorithm in WebGL"
    },
{
      id: "pink-outdoor",
      title: "Pink Outdoor",
      category: "FULLSTACK SYSTEM",
      group: "web",
      tagline: "Outdoor Equipment Rental Management System",
      description: "A web-based equipment rental system handling bookings, gear availability, payment workflows, and administrative control with transactional integrity.",
      tags: ["PHP Native", "MySQL", "Bootstrap", "Google OAuth 2.0", "SweetAlert2"],
      githubUrl: "https://github.com/rubybuildsdev/pink-outdoor",
      demoUrl: "https://pinkoutdoor.freedev.app/",
      image: "/images/projects/pink-outdoor/project-1-cover.webp",
      badge: "FEATURED",
      highlight: "State Machine & Booking Verification"
    },
{
      id: "litetv-launcher",
      title: "LiteTV Launcher",
      category: "ANDROID TV",
      group: "android",
      tagline: "Lightweight Android TV Launcher",
      description: "A D-Pad-friendly Android TV launcher for low-spec TVs (1-2 GB RAM): live clock and weather, app dock, recent apps, and favourite YouTube channels via RSS, with an automatic Lite Mode. Built with React, TypeScript, Vite, Tailwind CSS, and Capacitor 8.",
      tags: ["React", "TypeScript", "Tailwind CSS", "Vite", "Capacitor 8", "Android TV"],
      githubUrl: "https://github.com/rubybuildsdev/litetv-launcher",
      demoUrl: "",
      image: "/images/projects/litetv-launcher-cover.webp",
      highlight: "D-Pad Navigation & Lite Mode"
    },
{
      id: "rustclip",
      title: "RustClip",
      category: "ANDROID VIDEO EDITOR",
      group: "android",
      tagline: "Open-Source Android Video Editor (Fork of CapCraft)",
      description: "Fork of CapCraft (bearcraft-studios/capcraft-android): a 100% local, open-source Android video editor with a Rust engine and Kotlin/Jetpack Compose UI, with a multi-track timeline, 80+ filters, on-device auto captions, and 480p-4K export. My contributions focus on playback performance: seek-to-0 on replay, a lighter 270p preview, skipping swscale on skipped frames, and a zero-GPU preview fast path. AGPL-3.0-or-later; credits to upstream CapCraft and Concat.",
      tags: ["Rust", "Kotlin", "Jetpack Compose", "FFmpeg", "Android"],
      githubUrl: "https://github.com/rubybuildsdev/RustClip",
      demoUrl: "",
      image: "/images/projects/rustclip-cover.webp",
      badge: "FORK / CONTRIBUTION",
      highlight: "Playback Performance in Rust + Kotlin"
    },
{
      id: "kampusreserv",
      title: "KampusReserv",
      category: "UI DESIGN",
      group: "design",
      tagline: "Campus Room Booking, Designed in Figma",
      description: "A Figma UI design for booking campus rooms: sign in with student details, browse rooms, check details and availability, pick a date and time, submit a booking form with an optional letter, then wait for admin confirmation and track it in history. 7 screens, in Indonesian.",
      tags: ["Figma", "UI/UX", "Mobile Design"],
      figmaUrl: "https://www.figma.com/design/Gkf9JtEf9trjc95l7zzpXR/KampusReserv",
      image: "/images/projects/kampusreserv-cover.webp",
      badge: "COURSEWORK",
      highlight: "Booking Flow: 7 Screens"
    },
    {
      id: "mcu-timeline",
      title: "MCU Timeline",
      category: "INTERACTIVE 3D TRACKER",
      group: "web",
      tagline: "Fan-Made MCU Marathon Tracker on a Yggdrasil Map",
      description: "A fan-made tracker for my MCU marathon: 90 titles laid out on a horizontal Yggdrasil map in 3D, with the Earth-616 trunk, branching universes, and watch progress saved in the browser. Not affiliated with Marvel.",
      tags: ["React", "TypeScript", "Three.js", "Tailwind CSS", "PWA"],
      githubUrl: "https://github.com/rubybuildsdev/mcu-timeline",
      demoUrl: "https://marvel-timelines.vercel.app",
      image: "/images/projects/mcu-timeline-cover.webp",
      badge: "FAN PROJECT",
      highlight: "90 Titles, Yggdrasil Map & Progress Tracking"
    },
    {
      id: "this-portfolio",
      title: "This Portfolio",
      category: "PERSONAL PORTFOLIO",
      group: "web",
      tagline: "The site you're looking at right now",
      description: "My personal portfolio, built with React and TypeScript: an interactive hero, a draggable project fan, a terminal playground, and classic/cyber themes. You're already here, so this card doesn't open anything.",
      tags: ["React", "TypeScript", "Tailwind CSS", "Motion", "Vite"],
      githubUrl: "https://github.com/rubybuildsdev/ruby-portfolio",
      demoUrl: "https://rubyporto.vercel.app",
      image: "/images/projects/this-portfolio-cover.svg",
      badge: "YOU ARE HERE",
      highlight: "Interactive Hero, Card Fan & Themes",
      clickable: false
    }
  ] as Project[],

  journey: [
    {
      period: "Foundation",
      title: "Web Fundamentals",
      description: "Learned semantic HTML, responsive CSS layouts, and vanilla JavaScript, and built interfaces with them."
    },
    {
      period: "Expansion",
      title: "React, TypeScript & 3D",
      description: "Started building with React components, TypeScript, and WebGL with Three.js, including interactive simulations like CubeSolver."
    },
    {
      period: "Current Work",
      title: "Full-Stack Architecture",
      description: "Building applications end to end, with relational databases, auth workflows, and AI models in practical tools like Voxa Studio."
    },
    {
      period: "Looking Ahead",
      title: "Scalable Systems",
      description: "Going deeper into database query optimization, system resilience, and workflows that run by themselves."
    }
  ]
};
