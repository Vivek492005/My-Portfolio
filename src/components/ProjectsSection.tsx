import { motion } from "framer-motion";
import { ExternalLink, Github, Terminal, Activity, TrendingUp, Mic, Trophy, GraduationCap, type LucideIcon } from "lucide-react";
import { useState } from "react";

type Project = {
  icon: LucideIcon;
  title: string;
  description: string;
  tech: string[];
  features?: string[];
  github?: string;
  demo?: string;
  demoLabel?: string;
  color: string;
  categories: string[];
};

const featured: Project[] = [
  {
    icon: GraduationCap,
    title: "STUDY-BUDDY 🎓",
    description:
      "AI career & research platform for students — resume/ATS scoring, interview prep, roadmaps, research matching and a 91-tool Lab. YC W27 applicant (solo, Nov 2026).",
    tech: ["Flask", "Python", "Gemini", "Groq", "OpenRouter", "TF-IDF/BM25"],
    features: [
      "1,455 interview questions across 46 companies",
      "660 quizzes · 495 DSA problems · 91 Lab tools",
      "Resume/ATS scoring + research matching",
      "YC W27 applicant — solo, Nov 2026",
    ],
    github: "https://github.com/Vivek492005/STUDY-BUDDY",
    demo: "https://studdybuddy.online",
    color: "from-neon-purple to-primary",
    categories: ["AI/ML", "Web"],
  },
  {
    icon: Terminal,
    title: "Sunday 💻",
    description:
      "AI coding-agent IDE — VS Code plus an autonomous coding agent. Shipped in public, now at v2.1.2.",
    tech: ["TypeScript", "Electron", "VS Code"],
    features: [
      "Autonomous coding agent inside the editor",
      "Provider gateway: OpenRouter + Groq",
      "Open VSX extension gallery",
      "v2.1.2 — current release",
    ],
    github: "https://github.com/Vivek492005/Sunday",
    demo: "https://github.com/Vivek492005/Sunday/releases",
    demoLabel: "Download",
    color: "from-primary to-neon-blue",
    categories: ["AI/ML"],
  },
  {
    icon: TrendingUp,
    title: "FinVerse AI 📈",
    description:
      "Fintech platform — portfolio analytics, AI insights and market tools. Built as our B.Tech major project (Team CSE27-079), where I lead the team.",
    tech: ["Next.js", "Prisma", "Neon", "TypeScript"],
    features: [
      "Team Lead — GEHU major project",
      "Groww-style portfolio & market features",
      "Market Mood Index on FinVerse's own formula",
      "Live on Render",
    ],
    github: "https://github.com/FinverseAI/FinVerse-AI",
    demo: "https://finverse-eelh.onrender.com",
    color: "from-neon-blue to-neon-purple",
    categories: ["AI/ML", "Web"],
  },
];

const moreProjects: Project[] = [
  {
    icon: Mic,
    title: "JARVIS 🎙️",
    description:
      "Windows voice + text AI companion. JARVIS Elder Mode reached Round 2 of Wispr × Scaler “India Runs on Voice” (Nov 2026).",
    tech: ["Python", "Qwen", "DeepSeek"],
    github: "https://github.com/Vivek492005/JARVIS-AI---YOUR-PERSONAL-AI-COMPANION",
    demo: "https://youtu.be/7unsRYR8wPc",
    color: "from-primary to-neon-purple",
    categories: ["AI/ML", "Automation"],
  },
  {
    icon: Trophy,
    title: "Rankly 🏆",
    description:
      "Pay-to-rank student leaderboard — submit a claim, climb the board.",
    tech: ["Next.js", "Cashfree"],
    demo: "https://ranklyy.vercel.app",
    color: "from-neon-purple to-neon-blue",
    categories: ["Web"],
  },
  {
    icon: Terminal,
    title: "CompileFlow ⚡",
    description: "An interactive multi-language compiler pipeline visualizer that demonstrates lexical analysis, parsing, and Intel x86 code generation.",
    tech: ["React", "TypeScript", "Compiler Design", "Intel x86"],
    features: ["Multi-language support (C++, Python)", "Real-time AST visualization", "Intel x86 code generation", "Interactive token stream"],
    github: "https://github.com/Vivek492005/CompileFlow-An-Interactive-Multi-Language-Compiler-Pipeline-Visualizer-with-Intel-Code-Generation",
    demo: "https://vivek492005.github.io/CompileFlow-An-Interactive-Multi-Language-Compiler-Pipeline-Visualizer-with-Intel-Code-Generation/",
    color: "from-primary to-neon-blue",
    categories: ["Web"],
  },
  {
    icon: Activity,
    title: "TopoForge 💠",
    description: "A real-time anomaly detection platform using Topological Data Analysis (TDA) to identify patterns in complex network traffic.",
    tech: ["TDA", "Machine Learning", "Python", "Dashboard"],
    features: ["Persistent homology visualization", "Real-time network monitoring", "Anomaly scoring system", "Interactive 3D manifolds"],
    github: "https://github.com/Vivek492005/TopoForge---Real-time-Anomaly-Detection-Platform-using-Topological-Data-Analysis-TDA-",
    demo: "https://vivek492005.github.io/TopoForge---Real-time-Anomaly-Detection-Platform-using-Topological-Data-Analysis-TDA-/",
    color: "from-neon-blue to-neon-purple",
    categories: ["AI/ML"],
  },
];

const filters = ["All", "AI/ML", "Web", "Automation"];

const ProjectCard = ({ project, index, compact = false }: { project: Project; index: number; compact?: boolean }) => (
  <motion.div
    className="glass-card-hover group flex flex-col"
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.15 }}
  >
    <div className={`h-1 rounded-t-xl bg-gradient-to-r ${project.color}`} />
    <div className="p-6 flex flex-col flex-1">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <project.icon className="text-primary" size={22} />
        </div>
        <h3 className="font-heading font-semibold text-lg">{project.title}</h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{project.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {project.tech.map((t) => (
          <span key={t} className="text-xs font-mono px-2 py-1 rounded bg-secondary text-secondary-foreground">{t}</span>
        ))}
      </div>

      {!compact && project.features && (
        <ul className="text-xs text-muted-foreground space-y-1 mb-6 flex-1">
          {project.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span className="text-primary mt-0.5">▹</span> {f}
            </li>
          ))}
        </ul>
      )}

      <div className={`flex gap-4 mt-auto pt-4 border-t border-border/40 ${compact ? "flex-1 items-end" : ""}`}>
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <Github size={16} /> Code
          </a>
        )}
        {project.demo && (
          <a
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ExternalLink size={16} /> {project.demoLabel ?? "Demo"}
          </a>
        )}
      </div>
    </div>
  </motion.div>
);

const ProjectsSection = () => {
  const [active, setActive] = useState("All");
  const matches = (p: Project) => active === "All" || p.categories.includes(active);
  const visibleFeatured = featured.filter(matches);
  const visibleMore = moreProjects.filter(matches);

  return (
    <section id="projects" className="section-padding">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p className="text-primary font-mono text-sm mb-2 tracking-widest uppercase">Projects</p>
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Featured <span className="gradient-text">work</span>
          </h2>
        </motion.div>

        <div className="flex gap-3 mb-10 flex-wrap">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActive(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-mono transition-all duration-300 ${
                active === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleFeatured.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>

        {visibleMore.length > 0 && (
          <>
            <motion.h3
              className="text-xl md:text-2xl font-heading font-bold mt-16 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              More <span className="gradient-text">projects</span>
            </motion.h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleMore.map((project, i) => (
                <ProjectCard key={project.title} project={project} index={i} compact />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
