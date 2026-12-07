export interface Project {
  id: string;
  title: string;
  category: string;
  tagline?: string;
  description: string;
  tags: string[];
  githubUrl: string;
  demoUrl?: string;
  image?: string;
  video?: string;
  badge?: string;
  highlight?: string;
}

export interface Pillar {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  primaryStat: string;
  statLabel: string;
  badgeText: string;
  badgeColor?: string;
  technologies: string[];
}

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
      stat: "TypeScript First",
      points: "Building daily"
    },
    card2: {
      handle: "rubybuildsdev",
      title: "GitHub Activity",
      stat: "Public Repositories",
      status: "Active contributor"
    }
  },

  pillars: [
    {
      id: "frontend",
      step: "PILLAR 01",
      title: "FRONTEND ENGINEERING",
      subtitle: "Building responsive, type-safe interfaces with modern React, Three.js, and clean component architecture.",
      primaryStat: "REACT + TS",
      statLabel: "Modern UI",
      badgeText: "TAILWIND CSS",
      technologies: ["React", "TypeScript", "Tailwind CSS", "Three.js", "Vite"]
    },
    {
      id: "backend",
      step: "PILLAR 02",
      title: "BACKEND SYSTEMS",
      subtitle: "Designing RESTful APIs, relational schemas, and server runtimes that handle real data reliably.",
      primaryStat: "NODE + EXP",
      statLabel: "API Systems",
      badgeText: "REST APIs",
      technologies: ["PHP Native", "Node.js", "Express.js", "MySQL", "PostgreSQL"]
    },
    {
      id: "tools",
      step: "PILLAR 03",
      title: "WORKFLOW & AI TOOLING",
      subtitle: "Leveraging modern CLI tooling, Git workflows, and LLM APIs to build practical automation.",
      primaryStat: "GIT & MCP",
      statLabel: "Modern Flow",
      badgeText: "GEMINI API",
      technologies: ["Git", "GitHub", "Gemini API", "Linux / CLI", "Vercel"]
    }
  ],

  projects: [
    {
      id: "pink-outdoor",
      title: "Pink Outdoor",
      category: "FULLSTACK SYSTEM",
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
      id: "cube-solver",
      title: "CubeSolver 3D",
      category: "INTERACTIVE 3D",
      tagline: "Interactive 3D Rubik's Cube Simulator & Solver",
      description: "Interactive 3D cube simulation built with Three.js. Implements the Kociemba Two-Phase algorithm to calculate optimal solutions in under 20 moves.",
      tags: ["React", "Three.js", "Tailwind CSS", "Vite", "Vitest"],
      githubUrl: "https://github.com/rubybuildsdev/cube",
      demoUrl: "https://cubesolving.vercel.app",
      image: "/images/projects/cube-solver/poster.webp",
      video: "/images/projects/cube-solver/cube-solver.mp4",
      badge: "FEATURED",
      highlight: "Kociemba Two-Phase Algorithm in WebGL"
    },
    {
      id: "voxa-studio",
      title: "Voxa Studio",
      category: "AI VIDEO PRODUCTION",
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
      id: "litetv-launcher",
      title: "LiteTV Launcher",
      category: "ANDROID TV",
      tagline: "Lightweight Android TV Launcher",
      description: "Lightweight D-Pad-friendly Android TV launcher for low-spec TVs (1-2 GB RAM): live clock and weather, app dock, recent apps, and favourite YouTube channels via RSS, with an automatic Lite Mode. Built with React, TypeScript, Vite, Tailwind CSS, and Capacitor 8.",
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
      tagline: "Open-Source Android Video Editor — Fork of CapCraft",
      description: "Fork of CapCraft (bearcraft-studios/capcraft-android): a 100% local, open-source Android video editor with a Rust engine and Kotlin/Jetpack Compose UI — multi-track timeline, 80+ filters, on-device auto captions, and 480p–4K export. My contributions focus on playback performance: seek-to-0 on replay, a lighter 270p preview, skipping swscale on skipped frames, and a zero-GPU preview fast path. AGPL-3.0-or-later; credits to upstream CapCraft and Concat.",
      tags: ["Rust", "Kotlin", "Jetpack Compose", "FFmpeg", "Android"],
      githubUrl: "https://github.com/rubybuildsdev/RustClip",
      demoUrl: "",
      image: "/images/projects/rustclip-cover.webp",
      badge: "FORK / CONTRIBUTION",
      highlight: "Playback Performance in Rust + Kotlin"
    }
  ] as Project[],

  journey: [
    {
      period: "Foundation",
      title: "Web Fundamentals",
      description: "Learned semantic HTML, modern responsive CSS layouts, and vanilla JavaScript logic to build interfaces from the ground up."
    },
    {
      period: "Expansion",
      title: "React, TypeScript & 3D",
      description: "Adopted React component architecture, strict TypeScript typing, and WebGL with Three.js to build interactive simulations like CubeSolver."
    },
    {
      period: "Current Work",
      title: "Full-Stack Architecture",
      description: "Developing end-to-end applications with relational database persistence, auth workflows, and integrating AI models into practical tools like Voxa Studio."
    },
    {
      period: "Looking Ahead",
      title: "Scalable Systems",
      description: "Deepening knowledge in database query optimization, system resilience, and building reliable autonomous workflows."
    }
  ]
};
