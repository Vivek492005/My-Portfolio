import { motion } from "framer-motion";
import { Rocket, Terminal, Users, Mic, Trophy } from "lucide-react";

const experienceContent = [
  {
    title: "Nov 2026 — Team Lead, FinVerse AI",
    icon: Users,
    content: "Leading the FinVerse AI team building a fintech platform as our B.Tech major project (Team CSE27-079). Shipped Groww-style portfolio features and a Market Mood Index; live on Render.",
  },
  {
    title: "2026 — Founder, STUDY-BUDDY",
    icon: Rocket,
    content: "Solo founder of STUDY-BUDDY, an AI career & research platform for students — resume/ATS scoring, interview prep, research matching. Applied to Y Combinator W27 (Nov 2026). Live at studdybuddy.online.",
  },
  {
    title: "2025–26 — Builder, Sunday",
    icon: Terminal,
    content: "Building Sunday, an AI coding-agent IDE — VS Code plus an autonomous coding agent. Shipped in public through v2.1.2, with a provider gateway across OpenRouter and Groq.",
  },
  {
    title: "Nov 2026 — Wispr × Scaler, Round 2",
    icon: Mic,
    content: "JARVIS Elder Mode — a voice-first Windows companion for elders — reached Round 2 of “India Runs on Voice”. Demo and site shipped; Round 3 shortlist on 13 Dec.",
  },
  {
    title: "2025 — Best Startup Idea, SAARTHI'25",
    icon: Trophy,
    content: "Won Best Startup Idea at SAARTHI'25, a national-level hackathon for Persons with Disabilities (PwDs) — my first taste of pitching a product, not just a project.",
  },
];

const ExperienceSection = () => {
  return (
    <section id="experience" className="section-padding bg-secondary/20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.03),transparent_70%)] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="text-primary font-mono text-sm mb-2 tracking-widest uppercase">My Experience</p>
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
            Building in <span className="gradient-text">public</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Dated milestones — what I've actually shipped, not just studied. B.Tech CSE '27, Graphic Era Hill University.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {experienceContent.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-card p-8 hover:border-primary/40 transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="text-primary" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-heading font-bold mb-3 text-foreground/90 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed text-sm lg:text-base">
                    {item.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 p-8 glass-card border-primary/20 bg-primary/[0.02] text-center max-w-4xl mx-auto"
        >
          <p className="text-lg text-foreground italic leading-relaxed">
            "Currently: growing STUDY-BUDDY from ₹0, leading FinVerse AI, and shipping Sunday — building in public, shipping &gt; talking."
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ExperienceSection;
