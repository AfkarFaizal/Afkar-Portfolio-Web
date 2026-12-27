// @ts-check

/**
 * @typedef {Object} ProjectItem
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} type
 * @property {string} summary
 * @property {string} problem
 * @property {string} solution
 * @property {string[]} architecture
 * @property {string[]} tags
 * @property {string} image
 * @property {string} imageAlt
 * @property {number} width
 * @property {number} height
 * @property {string} liveUrl
 * @property {string} repoUrl
 * @property {boolean} [featured]
 */

/**
 * Centralized single source of truth for all portfolio content.
 * Update text, skills, projects, timeline entries, and links here
 * without touching any UI component.
 */
export const portfolioData = {
  meta: {
    brand: "MA",
    fullName: "Mohomad Afkar",
    firstName: "Mohomad",
    lastName: "Afkar",
    roleLine: "IT Student · Full-Stack Developer · UI/UX Designer",
    email: "mohomadafkar19@gmail.com",
    location: "Malabe, Sri Lanka",
    availability: "Open to internships & full-stack roles",
    resumeUrl: "resume.html",
    siteUrl: "https://mohomadafkar.dev",
    year: 2026
  },

  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "Contact", href: "#contact" }
  ],

  hero: {
    kicker: "Hello, I'm",
    valueProp:
      "I engineer fast, accessible, and maintainable web applications — from secure Spring Boot APIs to responsive React interfaces.",
    primaryCta: { label: "View Projects", href: "#projects" },
    secondaryCta: { label: "Download Resume", href: "resume.html" },
    tertiaryCta: { label: "Contact Me", href: "#contact" },
    stats: [
      { value: "02+", label: "Years Building" },
      { value: "08+", label: "Projects Shipped" },
      { value: "15+", label: "Technologies" }
    ],
    card: {
      topLeft: "PORTFOLIO / 2026",
      topRight: "FULL-STACK",
      initials: "MA",
      status: "ONLINE",
      affiliation: "SLIIT · BSc IT",
      code: [
        { key: "const", expr: "developer = {" },
        { key: "focus:", val: '"scalable full-stack"' },
        { key: "stack:", val: '"Java · Spring · React"' },
        { key: "mindset:", val: '"ship clean UX"' }
      ],
      floatingTags: ["Java + Spring", "React", "UI / UX"]
    }
  },

  about: {
    sectionLabel: "01 / ABOUT",
    miniTitle: "A little about me",
    headlineStart: "Turning ideas into",
    headlineAccent: "reliable software.",
    paragraphs: [
      "I'm a BSc (Hons) Information Technology undergraduate at SLIIT with a strong focus on full-stack engineering, clean architecture, and thoughtful UI/UX.",
      "I enjoy taking problems from an early sketch to a tested, production-ready product — balancing backend security, maintainable data models, and accessible front-end design."
    ],
    cta: { label: "Let's build something", href: "#contact" },
    pillars: [
      {
        number: "01",
        icon: "⌘",
        title: "Full-Stack Engineering",
        description:
          "RESTful APIs, relational and NoSQL databases, session security, and responsive front-end interfaces."
      },
      {
        number: "02",
        icon: "✦",
        title: "UI/UX & Accessibility",
        description:
          "WCAG-compliant contrast, keyboard-friendly flows, mobile-first layouts, and purposeful micro-interactions."
      },
      {
        number: "03",
        icon: "↗",
        title: "Problem Solving",
        description:
          "Breaking complex product requirements into modular, testable components that stay easy to evolve."
      }
    ]
  },

  skills: {
    sectionLabel: "02 / SKILLS",
    headlineStart: "My",
    headlineAccent: "toolbox.",
    subtitle:
      "Grouped by layer so it's easy to scan the languages, frameworks, databases, and engineering tools I work with.",
    groups: [
      {
        number: "01",
        title: "Languages",
        items: ["Java", "JavaScript (ES6+)", "TypeScript", "Python", "SQL", "HTML5", "CSS3"]
      },
      {
        number: "02",
        title: "Frameworks & Libraries",
        items: ["Spring Boot", "Spring Security", "React", "React Native", "Node.js", "Express.js", "Tailwind CSS"]
      },
      {
        number: "03",
        title: "Databases",
        items: ["MongoDB", "MySQL", "SQL Server", "Mongoose / Spring Data"]
      },
      {
        number: "04",
        title: "Tools & Cloud",
        items: ["Git", "GitHub", "Docker", "Postman", "Maven", "npm", "VS Code", "Vercel", "Railway"]
      },
      {
        number: "05",
        title: "Architecture & Practices",
        items: ["REST APIs", "OOP & SOLID", "MVC", "CSRF & RBAC", "WCAG Accessibility", "Responsive Design"]
      },
      {
        number: "06",
        title: "Design & Analytics",
        items: ["Figma", "Wireframing", "Design Systems", "Power BI", "Microsoft Excel"]
      }
    ]
  },

  /** @type {{ sectionLabel: string, headlineStart: string, headlineAccent: string, subtitle: string, items: ProjectItem[] }} */
  projects: {
    sectionLabel: "03 / SELECTED WORK",
    headlineStart: "Things I've",
    headlineAccent: "built.",
    subtitle:
      "Academic, personal, and full-stack engineering builds. Filter by category or open any project for architecture highlights.",
    items: [
    
      {
        id: "ridelink",
        title: "RideLink",
        category: "Full-Stack",
        type: "FULL-STACK / SPRING BOOT",
        summary:
          "A ride dispatch and booking platform built around layered service architecture, REST APIs, and MongoDB workflows.",
        problem:
          "Coordinating riders, drivers, and live trip states often breaks down when booking logic and persistence are tightly coupled.",
        solution:
          "Designed a modular Spring Boot backend with validated DTO contracts, clear state transitions (pending → matched → en route → completed), and indexed MongoDB collections.",
        architecture: [
          "Controller → Service → Repository layered Spring Boot architecture with Java 21 records for DTOs",
          "MongoDB document modeling with compound indexes for fast ride queue lookup",
          "Explicit ride lifecycle state validation and centralized HTTP error handling",
          "Responsive operational dashboard concept with live KPI summary cards"
        ],
        tags: ["Java", "Spring Boot", "MongoDB", "REST API"],
        image: "assets/images/project-ridelink.svg",
        imageAlt: "RideLink ride dispatch dashboard interface showing active rides and service health",
        width: 800,
        height: 500,
        liveUrl: "https://github.com/AfkarFaizal",
        repoUrl: "https://github.com/AfkarFaizal",
        featured: true
      },

      {
        id: "portfolio-dashboard",
        title: "Portfolio & Task Dashboard",
        category: "Full-Stack",
        type: "SECURITY & FULL-STACK",
        summary:
          "This very platform: a WCAG AA portfolio paired with an authenticated Spring Security progress dashboard and contact inbox.",
        problem:
          "Most personal portfolios rely on static mailto forms and lack a secure way to track project milestones privately.",
        solution:
          "Built a centralized Vanilla ES-module frontend with zero build overhead, backed by Spring Boot 3, BCrypt sessions, CSRF protection, rate-limited contact submissions, and MongoDB.",
        architecture: [
          "Session-based Spring Security with HttpOnly SameSite=Lax cookies and CSRF token verification",
          "Admin role bootstrapping strictly from environment variables (zero secrets in source control)",
          "Single-source portfolioData.js driving Home, Resume, Projects, Skills, and Timeline views",
          "Sanitized, honeypot-protected contact endpoint with per-IP rate limiting and admin inbox"
        ],
        tags: ["Java", "Spring Security", "JavaScript", "MongoDB", "Docker"],
        image: "assets/images/project-portfolio.svg",
        imageAlt: "Admin progress dashboard preview showing task counts, progress bar, and security badges",
        width: 800,
        height: 500,
        liveUrl: "#home",
        repoUrl: "https://github.com/AfkarFaizal"
      },

      {
        id: "island-tea-cafe",
        title: "Island Tea Cafe",
        category: "Web",
        type: "WEB APPLICATION",
        summary:
          "A responsive cafe catalog and order management app pairing clean visual merchandising with full CRUD backend APIs.",
        problem:
          "Small specialty cafes need an intuitive interface to update seasonal menus, stock states, and incoming orders without manual spreadsheets.",
        solution:
          "Created a mobile-first menu and admin CRUD workflow backed by Spring Boot validation and structured inventory states.",
        architecture: [
          "Clean RESTful menu and order endpoints with server-side Bean Validation",
          "Responsive grid catalog adaptable from 320px phones to widescreen displays",
          "Stock-state badges and quick-order actions designed for touch devices",
          "Clear separation between presentation templates and data access layer"
        ],
        tags: ["Spring Boot", "HTML5", "CSS3", "JavaScript", "CRUD"],
        image: "assets/images/project-island-tea.svg",
        imageAlt: "Island Tea Cafe web storefront showing Ceylon tea menu cards and order controls",
        width: 800,
        height: 500,
        liveUrl: "https://github.com/AfkarFaizal",
        repoUrl: "https://github.com/AfkarFaizal"
      },

      {
        id: "lost-found",
        title: "Lost & Found",
        category: "Mobile",
        type: "MOBILE / REACT NATIVE",
        summary:
          "A mobile-first campus app concept for reporting, searching, and matching lost and found belongings quickly.",
        problem:
          "Campus lost-item reports get buried across messaging groups, making it slow for students to verify and recover misplaced gear.",
        solution:
          "Designed a structured feed with status pills (Lost, Found, Matched), photo-first reporting forms, and searchable location filters.",
        architecture: [
          "Component-driven React Native + Expo navigation flow with reusable item cards",
          "Structured report schema capturing category, campus location, timestamp, and status",
          "Optimistic search filtering and clear status indicators for fast scanning",
          "Accessible touch targets and high-contrast typography for outdoor mobile readability"
        ],
        tags: ["React Native", "Expo", "JavaScript", "UI/UX"],
        image: "assets/images/project-lost-found.svg",
        imageAlt: "Lost and Found mobile app mockups displaying item reporting and campus feed screens",
        width: 800,
        height: 500,
        liveUrl: "https://github.com/mohomadafkar",
        repoUrl: "https://github.com/mohomadafkar"
      }
    ]
  },

  experience: {
    sectionLabel: "04 / EXPERIENCE & EDUCATION",
    miniTitle: "Chronological timeline",
    headlineStart: "Learning by",
    headlineAccent: "shipping.",
    subtitle: "Academic milestones, full-stack project engineering, and readiness for industry internships.",
    items: [
      {
        period: "2026",
        kind: "EDUCATION · CURRENT",
        title: "BSc (Hons) in Information Technology",
        organization: "SLIIT · Malabe (Year 3)",
        summary:
          "Specializing in full-stack software engineering, distributed backend architecture, and secure web development while preparing for a software engineering internship."
      },
      {
        period: "2025 – 2026",
        kind: "PROJECT EXPERIENCE",
        title: "Full-Stack Developer (Academic & Personal)",
        organization: "Java · Spring Boot · React · MongoDB",
        summary:
          "Built end-to-end systems including RideLink, Island Tea Cafe, and an authenticated portfolio task dashboard using Git workflows, Docker, REST APIs, and Spring Security."
      },
      {
        period: "2025",
        kind: "MOBILE & UI/UX",
        title: "Cross-Platform & Interface Design Projects",
        organization: "React Native · Expo · Figma",
        summary:
          "Prototyped user flows, wireframes, and accessible component systems for mobile-first applications such as the campus Lost & Found app."
      },
      {
        period: "2024",
        kind: "EDUCATION · FOUNDATION",
        title: "Started IT Undergraduate Degree",
        organization: "SLIIT · Malabe",
        summary:
          "Established core foundations in OOP, data structures, relational databases (SQL/MySQL), software engineering principles, and responsive web fundamentals."
      }
    ]
  },

  contact: {
    sectionLabel: "05 / CONTACT",
    miniTitle: "Have a project or role in mind?",
    headlineStart: "Let's build something",
    headlineAccent: "great together.",
    copy:
      "I'm open to software engineering internships, freelance collaborations, and interesting full-stack projects. Send a note below or copy my email directly.",
    email: "mohomadafkar19@gmail.com",
    submitLabel: "Send Message",
    endpoint: "/api/contact"
  },

  socials: [
    { label: "GitHub", href: "https://github.com/AfkarFaizal", ariaLabel: "Visit Mohomad Afkar on GitHub" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mohomad-afkar-120103suzzi/", ariaLabel: "Visit Mohomad Afkar on LinkedIn" },
    
  ],

  footer: {
    note: "Designed & engineered for speed, accessibility, and clarity.",
    backToTopLabel: "Back to top ↑"
  }
};
