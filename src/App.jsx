import { useState, useEffect, lazy, Suspense } from "react";

import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import {
  ArrowUpRight,
  ArrowUp,
  Download,
  Link,
  Code2,
  MapPin,
  Command,
  Menu,
  X,
  Braces,
  Layers,
  Terminal,
  Copy,
  Check,
  GraduationCap,
  Briefcase,
  Target,
  Sparkles,
  Settings2,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import {
  FaJava,
  FaCss3Alt,
  FaLightbulb,
  FaWandMagicSparkles,
} from "react-icons/fa6";
import {
  SiJavascript,
  SiPython,
  SiHtml5,
  SiReact,
  SiTailwindcss,
  SiMysql,
  SiSpringboot,
  SiGit,
  SiGithub,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { TbBinaryTree } from "react-icons/tb";
import { RiSparkling2Fill } from "react-icons/ri";
import { getDefaultPortfolioData } from "./data/portfolio";
import { analyticsPromise } from "./firebase";
import { fetchPortfolioData } from "./services/portfolioStore";
import ProjectVisual from "./components/ProjectVisual";
import ContactForm from "./components/ContactForm";
import ResumeSection from "./components/ResumeSection";
import GitHubActivity from "./components/GitHubActivity";
import CertificateCard from "./components/CertificateCard";
import { Modal, CommandPalette, CustomCursor } from "./components/Overlays";
import profilePhoto from "./assets/profile-photo.jpg";

const AdminPage = lazy(() => import("./components/AdminPage"));

function checkIsAdminRoute() {
  if (typeof window === "undefined") return false;
  return (
    window.location.pathname === "/admin" ||
    window.location.hash === "#/admin"
  );
}

function getRepoUrl(githubBase, repo) {
  if (!repo) return githubBase;
  return repo.startsWith("http") ? repo : `${githubBase}/${repo}`;
}

function ProjectPreviewMedia({ project }) {
  const [failedSrc, setFailedSrc] = useState("");
  const imgSrc = project?.image || "";
  if (imgSrc && failedSrc !== imgSrc) {
    return (
      <div className="project-art project-custom-media">
        <img
          src={imgSrc}
          alt={`${project.name} preview`}
          className="project-custom-img"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(imgSrc)}
        />
      </div>
    );
  }
  return <ProjectVisual type={project.id} />;
}
const nav = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Achievements",
  "Contact",
];
const filters = [
  "All Projects",
  "React & JavaScript",
  "Web Applications",
  "Developer Tools",
  "Java / Backend",
  "IoT & Academic Projects",
];
function Reveal({ children, className = "", ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <i />
      {children}
    </div>
  );
}
function Socials({ profile }) {
  return (
    <div className="socials">
      <a
        href={profile.github}
        aria-label="GitHub profile"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Code2 size={18} />
      </a>
      <a
        href={profile.linkedin}
        aria-label="LinkedIn profile"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Link size={18} />
      </a>
      <a
        href={profile.leetcode}
        aria-label="LeetCode profile"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Code2 size={19} />
      </a>
    </div>
  );
}
function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute);
  const [portfolioData, setPortfolioData] = useState(getDefaultPortfolioData);
  const [failedProfileImg, setFailedProfileImg] = useState("");
  const {
    profile,
    basicDetails,
    projects,
    skillGroups,
    achievements,
    experiences,
  } = portfolioData;

  const [menu, setMenu] = useState(false),
    [active, setActive] = useState("home"),
    [filter, setFilter] = useState("All Projects"),
    [skill, setSkill] = useState("All skills"),
    [project, setProject] = useState(null),
    [certificate, setCertificate] = useState(null),
    [palette, setPalette] = useState(false),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState(false),
    [terminal, setTerminal] = useState("about"),
    [scrolled, setScrolled] = useState(false);
    
  const [effects, setEffects] = useState(() => {
    try {
      return localStorage.getItem("canvas-effects") !== "off";
    } catch {
      return true;
    }
  });
  const reduced = useReducedMotion();
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const darkMode = theme === "dark";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", darkMode ? "#0A0A0A" : "#FFFFFF");
    }
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, [theme, darkMode]);

  const { scrollYProgress } = useScroll();

  useEffect(() => {
    analyticsPromise.catch(() => null);
    let mounted = true;
    fetchPortfolioData().then((res) => {
      if (mounted && res.exists && res.data) {
        setPortfolioData(res.data);
      }
    });
    function syncRoute() {
      setIsAdminRoute(checkIsAdminRoute());
    }
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      mounted = false;
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  function navigateTo(path) {
    if (path === "/admin") {
      window.history.pushState({}, "", "/admin");
      setIsAdminRoute(true);
      window.scrollTo(0, 0);
    } else {
      window.history.pushState({}, "", "/");
      setIsAdminRoute(false);
      window.scrollTo(0, 0);
    }
  }

  useEffect(() => {
    if (isAdminRoute) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((e) => obs.observe(e));
    function scroll() {
      setScrolled(window.scrollY > 80);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    function key(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setPalette((x) => !x);
      }
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", key);
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, [isAdminRoute]);
  useEffect(() => {
    document.documentElement.dataset.effects =
      effects && !reduced ? "on" : "off";
    try {
      localStorage.setItem("canvas-effects", effects ? "on" : "off");
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, [effects, reduced]);
  async function copy() {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }
  function magnetize(e) {
    if (!effects || reduced || e.pointerType !== "mouse") return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - bounds.left - bounds.width / 2) * 0.1;
    const y = (e.clientY - bounds.top - bounds.height / 2) * 0.15;
    e.currentTarget.style.transform = "translate(" + x + "px," + y + "px)";
  }
  function tilt(e) {
    if (!effects || reduced || !matchMedia("(pointer:fine)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform =
      "perspective(1100px) rotateX(" +
      (e.clientY - r.top - r.height / 2) / -90 +
      "deg) rotateY(" +
      (e.clientX - r.left - r.width / 2) / 90 +
      "deg)";
  }
  const skillMeta = {
    Java: { Icon: FaJava, light: "#EA2D2E", dark: "#F89820" },
    JavaScript: {
      Icon: SiJavascript,
      light: "#F7DF1E",
      dark: "#F7DF1E",
      darkTile: true,
    },
    Python: { Icon: SiPython, light: "#3776AB", dark: "#4B8BBE" },
    HTML5: { Icon: SiHtml5, light: "#E34F26", dark: "#F16529" },
    CSS3: { Icon: FaCss3Alt, light: "#1572B6", dark: "#38BDF8" },
    "React.js": { Icon: SiReact, light: "#087EA4", dark: "#61DAFB" },
    "Tailwind CSS": {
      Icon: SiTailwindcss,
      light: "#0284C7",
      dark: "#38BDF8",
    },
    "Core Java": { Icon: FaJava, light: "#E76F00", dark: "#FB923C" },
    MySQL: { Icon: SiMysql, light: "#00618A", dark: "#4FA3D1" },
    "Java backend · Learning": {
      Icon: SiSpringboot,
      light: "#5A9E2F",
      dark: "#6DB33F",
    },
    Git: { Icon: SiGit, light: "#F05032", dark: "#F46B52" },
    GitHub: { Icon: SiGithub, light: "#181717", dark: "#F4F4F5" },
    "VS Code": { Icon: VscVscode, light: "#007ACC", dark: "#38BDF8" },
    DSA: { Icon: TbBinaryTree, light: "#7C3AED", dark: "#A78BFA" },
    "Problem Solving": { Icon: FaLightbulb, light: "#D97706", dark: "#FBBF24" },
    "Prompt Engineering": {
      Icon: FaWandMagicSparkles,
      light: "#DB2777",
      dark: "#F472B6",
    },
    "AI & Generative AI": {
      Icon: RiSparkling2Fill,
      light: "#059669",
      dark: "#34D399",
    },
  };
  const skillCategories = Object.entries(skillGroups).filter(
    ([category]) =>
      category !== "All skills" &&
      (skill === "All skills" || skill === category),
  );
  const terminalContent = {
    about: [
      `name: "${profile.name}"`,
      `location: "${profile.location}"`,
      'focus: ["React", "Java", "Useful software"]',
    ],
    stack: [
      'frontend: ["React.js", "Tailwind CSS"]',
      'backend: ["Core Java", "MySQL"]',
      'learning: "Java backend development"',
    ],
    now: [
      'building: "Projects that solve practical problems"',
      'practising: "Data structures & algorithms"',
      'exploring: "AI-assisted development"',
    ],
  };

  const heroPhotoSrc =
    profile.profileImage && failedProfileImg !== profile.profileImage
      ? profile.profileImage
      : profilePhoto;

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion={effects ? "user" : "always"}>
        <Suspense
          fallback={
            <div className="admin-shell admin-center">
              <div className="admin-login-card">
                <p className="admin-muted">Loading Admin Console…</p>
              </div>
            </div>
          }
        >
          <AdminPage
            initialData={portfolioData}
            theme={theme}
            onToggleTheme={() =>
              setTheme((prev) => (prev === "dark" ? "light" : "dark"))
            }
            onNavigateHome={() => navigateTo("/")}
            onDataUpdated={setPortfolioData}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={effects ? "user" : "always"}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <motion.div
        className="scroll-progress"
        style={{ scaleX: scrollYProgress }}
      />
      <CustomCursor enabled={effects && !reduced} />
      <header className={scrolled ? "navbar scrolled" : "navbar"}>
        <a className="logo" href="#home" aria-label="Mansoor home">
          MS<span>.</span>
        </a>
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={menu ? "nav-links open" : "nav-links"}
        >
          {nav.map((x) => (
            <a
              key={x}
              href={"#" + x.toLowerCase()}
              className={active === x.toLowerCase() ? "active" : ""}
              aria-current={active === x.toLowerCase() ? "location" : undefined}
              onClick={() => setMenu(false)}
            >
              {x}
            </a>
          ))}
          <a
            className="nav-mobile-resume"
            href={profile.resume || "#resume"}
            download="Shaik_Mansoor_Sadhik_Resume.pdf"
            onClick={() => setMenu(false)}
          >
            <Download size={15} aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        </nav>
        <div className="nav-actions">
          <button
            className="command-trigger"
            onClick={() => setPalette(true)}
            aria-label="Open command palette"
          >
            <Command size={13} />
            <span>K</span>
          </button>
          <button
            type="button"
            className="theme-toggle"
            onClick={() =>
              setTheme((prev) => (prev === "dark" ? "light" : "dark"))
            }
            aria-label={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
            aria-pressed={darkMode}
            title={
              darkMode
                ? "Dark mode enabled — switch to light mode"
                : "Light mode enabled — switch to dark mode"
            }
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              {darkMode ? <Moon size={17} /> : <Sun size={17} />}
            </span>
          </button>
          <a
            className="nav-resume"
            href={profile.resume || "#resume"}
            download="Shaik_Mansoor_Sadhik_Resume.pdf"
          >
            <span>Download Resume</span>
            <Download size={14} aria-hidden="true" />
          </a>
          <button
            className="menu-toggle icon-button"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="main-navigation"
            onClick={() => setMenu((x) => !x)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section id="home" className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-shell">
            <div className="hero-main">
              <div className="hero-content">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="hero-eyebrow"
                >
                  <span className="eyebrow-line" />{" "}
                  {(profile.location || "HYDERABAD, INDIA").toUpperCase()} ·{" "}
                  {(basicDetails.eyebrowRole || "DEVELOPER").toUpperCase()}{" "}
                  <span className="wave-symbol" aria-hidden="true">
                    ✳
                  </span>
                </motion.div>
                <h1 className="hero-name" aria-label={profile.name}>
                  {(() => {
                    const parts = (profile.name || "Shaik Mansoor Sadhik")
                      .trim()
                      .toUpperCase()
                      .split(/\s+/);
                    const lines =
                      parts.length > 1
                        ? [parts[0], parts.slice(1).join(" ")]
                        : [parts[0]];
                    return lines.map((line, i) => (
                      <span className="hero-line" key={line}>
                        <motion.span
                          initial={{ y: "105%", opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{
                            duration: 0.75,
                            delay: 0.1 + i * 0.12,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          {line}
                        </motion.span>
                      </span>
                    ));
                  })()}
                </h1>
                <motion.div
                  className="hero-details"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.6 }}
                >
                  <p className="professional-headline">
                    {basicDetails.headline}
                  </p>
                  <p className="hero-technologies">
                    {basicDetails.technologies}
                  </p>
                  <p className="hero-description">
                    {basicDetails.heroDescription}
                  </p>
                  <div className="hero-buttons">
                    <a
                      className="button primary magnetic"
                      href="#projects"
                      onPointerMove={magnetize}
                      onPointerLeave={(e) =>
                        (e.currentTarget.style.transform = "")
                      }
                    >
                      Explore My Work <ArrowUpRight size={17} />
                    </a>
                    <a
                      className="button secondary"
                      href={profile.resume || "#resume"}
                      download="Shaik_Mansoor_Sadhik_Resume.pdf"
                    >
                      Download Resume <Download size={16} aria-hidden="true" />
                    </a>
                  </div>
                  <div className="hero-social-row">
                    <Socials profile={profile} />
                    <span className="vertical-rule" aria-hidden="true" />
                    <span className="hero-location">
                      <MapPin size={13} aria-hidden="true" /> {profile.location}
                    </span>
                  </div>
                </motion.div>
              </div>
              <motion.div
                className="hero-visual"
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="hero-portrait-stage">
                  <div className="hero-portrait-aura" aria-hidden="true" />
                  <div className="hero-portrait-ring" aria-hidden="true" />
                  <div className="hero-photo-frame">
                    <img
                      src={heroPhotoSrc}
                      alt={`${profile.name} — ${basicDetails.headline}`}
                      className="hero-photo"
                      loading="eager"
                      decoding="async"
                      onError={() => {
                        if (profile.profileImage) {
                          setFailedProfileImg(profile.profileImage);
                        }
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="hero-bottom">
              <a
                href="#about"
                className="scroll-cue"
                aria-label="Scroll to about section"
              >
                <span className="scroll-mouse" aria-hidden="true">
                  <i />
                </span>
                <span>SCROLL TO EXPLORE</span>
              </a>
              {profile.available && (
                <span className="availability">
                  <i aria-hidden="true" /> {basicDetails.availabilityText}
                </span>
              )}
            </div>
          </div>
        </section>
        <div className="tech-ribbon">
          
          <div>
            <span>
              <Code2 size={17} /> Java
            </span>
            <i />
            <span>
              <span className="react-symbol">⚛</span> React.js
            </span>
            <i />
            <span>
              <Braces size={17} /> JavaScript
            </span>
            <i />
            <span>
              <Layers size={17} /> Full Stack
            </span>
            <i />
            <span>
              <Sparkles size={17} /> Creative Thinking
            </span>
          </div>
        </div>
        <section id="about" className="section about-section">
          <Reveal className="about-copy">
            <SectionLabel number="01">BEHIND THE CODE</SectionLabel>
            <h2>
              A little about
              <br />
              the developer
              <br />
              <span className="muted-heading">behind the code.</span>
            </h2>
            <p className="about-intro">{basicDetails.aboutIntro}</p>
            <a className="text-link" href="#resume">
              More about me, in my resume <ArrowUpRight size={17} />
            </a>
          </Reveal>
          <Reveal className="about-visual">
            <div className="identity-terminal">
              <div className="terminal-top">
                <span>
                  <i />
                  <i />
                  <i />
                </span>
                <small>mansoor / developer.js</small>
                <Terminal size={15} />
              </div>
              <div className="terminal-tabs">
                {["about", "stack", "now"].map((x) => (
                  <button
                    key={x}
                    onClick={() => setTerminal(x)}
                    className={terminal === x ? "selected" : ""}
                  >
                    {x}
                    <span>.js</span>
                  </button>
                ))}
              </div>
              <div className="terminal-body">
                <div>
                  <span className="code-purple">const</span> developer = {"{"}
                </div>
                {terminalContent[terminal].map((x, i) => (
                  <div className="code-line" key={x}>
                    <span className="line-number">{i + 2}</span>
                    <span>{x},</span>
                  </div>
                ))}
                <div>{"};"}</div>
                <div className="terminal-comment">
                  // Always a work in progress. Always moving forward.
                </div>
                <div className="terminal-prompt">
                  <ChevronRight size={15} />
                  <span>let’s build something meaningful</span>
                  <i />
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal className="about-highlights">
            <article className="about-highlight-card">
              <div className="about-highlight-head">
                <span className="about-highlight-icon" aria-hidden="true">
                  <GraduationCap size={18} />
                </span>
                <span className="eyebrow">EDUCATION</span>
              </div>
              <h3>{basicDetails.education.degree}</h3>
              <p>{basicDetails.education.summary}</p>
            </article>
            <article className="about-highlight-card">
              <div className="about-highlight-head">
                <span className="about-highlight-icon" aria-hidden="true">
                  <Briefcase size={18} />
                </span>
                <span className="eyebrow">EXPERIENCE</span>
              </div>
              <h3>{basicDetails.experienceHighlight.title}</h3>
              <p>{basicDetails.experienceHighlight.summary}</p>
            </article>
            <article className="about-highlight-card">
              <div className="about-highlight-head">
                <span className="about-highlight-icon" aria-hidden="true">
                  <Target size={18} />
                </span>
                <span className="eyebrow">CAREER GOAL</span>
              </div>
              <h3>{basicDetails.careerGoal.title}</h3>
              <p>{basicDetails.careerGoal.summary}</p>
            </article>
          </Reveal>
        </section>
        <section id="skills" className="section skills-section">
          <Reveal>
            <div className="section-heading">
              <div>
                <SectionLabel number="02">MY TOOLKIT</SectionLabel>
                <h2>
                  The tools.
                  <br />
                  <span className="muted-heading">And the thinking.</span>
                </h2>
              </div>
              
            </div>
            <div className="filters" aria-label="Filter skills by category">
              {Object.keys(skillGroups).map((x) => (
                <button
                  key={x}
                  aria-pressed={skill === x}
                  className={skill === x ? "selected" : ""}
                  onClick={() => setSkill(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="skills-grouped" aria-live="polite">
              {skillCategories.map(([category, items]) => (
                <div className="skill-category-group" key={category}>
                  <div className="skill-category-header">
                    <h3>{category}</h3>
                    <span>{items.length}</span>
                  </div>
                  <div className="skill-cards-grid">
                    {items.map((name) => {
                      const meta = skillMeta[name];
                      const SkillIcon = meta?.Icon || Code2;
                      return (
                        <div className="skill-card" key={category + "-" + name}>
                          <span
                            className={
                              "skill-card-icon" +
                              (meta?.darkTile ? " is-dark-tile" : "")
                            }
                            style={{
                              "--skill-color-light":
                                meta?.light || "var(--accent-text)",
                              "--skill-color-dark":
                                meta?.dark || "var(--accent-text)",
                            }}
                            aria-hidden="true"
                          >
                            <SkillIcon size={22} />
                          </span>
                          <span className="skill-card-name">
                            {name}
                            {name.includes("Learning") && (
                              <i className="learning-dot" aria-hidden="true" />
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="skills-note">
              <span className="learning-dot" /> Java backend development is an
              active learning focus. Skills are shown without arbitrary
              proficiency scores.
            </p>
          </Reveal>
        </section>
        <section id="projects" className="section projects-section">
          <Reveal>
            <div className="section-heading">
              <div>
                <SectionLabel number="03">SELECTED PROJECTS</SectionLabel>
                <h2>
                  Selected work.
                  <br />
                  <span className="muted-heading">Real things built.</span>
                </h2>
              </div>
              <div className="heading-aside">
                
                <a
                  className="text-link"
                  href={profile.github + "?tab=repositories"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore all repositories <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
            <div className="filters" aria-label="Filter projects">
              {filters.map((x) => (
                <button
                  key={x}
                  aria-pressed={filter === x}
                  className={filter === x ? "selected" : ""}
                  onClick={() => setFilter(x)}
                >
                  {x}
                  {filter === x && (
                    <span>
                      {x === "All Projects"
                        ? projects.length
                        : projects.filter((p) => p.filters.includes(x)).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </Reveal>
          <div className="project-grid" aria-live="polite">
            {projects
              .filter(
                (p) => filter === "All Projects" || p.filters.includes(filter),
              )
              .map((p) => (
                <Reveal
                  key={p.id}
                  className={
                    "project-card " + (p.id === "explorer" ? "featured" : "")
                  }
                >
                  <div
                    className="project-tilt"
                    onPointerMove={tilt}
                    onPointerLeave={(e) =>
                      (e.currentTarget.style.transform = "")
                    }
                  >
                    <button
                      type="button"
                      className="project-preview"
                      data-cursor="View project"
                      onClick={() => setProject(p)}
                      aria-label={"View " + p.name + " details"}
                    >
                      <ProjectPreviewMedia project={p} />
                      <span className="preview-arrow">
                        <ArrowUpRight size={18} />
                      </span>
                    </button>
                  </div>
                  <div className="project-info">
                    <div className="project-category">
                      <span>{p.category}</span>
                      <span>/{p.number}</span>
                    </div>
                    <div className="project-title-row">
                      <button type="button" onClick={() => setProject(p)}>
                        <h3>{p.name}</h3>
                      </button>
                    </div>
                    <p className="project-description">{p.description}</p>
                    <div className="tags">
                      {p.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <div className="project-links">
                      <a
                        className="project-action project-action-github"
                        href={getRepoUrl(profile.github, p.repo)}
                        aria-label={"Open " + p.name + " GitHub repository"}
                        data-cursor="Open repository"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Code2 size={15} />
                        <span>GitHub</span>
                      </a>
                      {p.demo && (
                        <a
                          className="project-action project-action-demo"
                          href={p.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={"Open " + p.name + " live demo"}
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
          </div>
          
        </section>
        <section id="experience" className="section experience-section">
          <Reveal>
            <SectionLabel number="04">THE JOURNEY SO FAR</SectionLabel>
            <div className="section-heading">
              <h2>
                Learning by doing.
                <br />
                <span className="muted-heading">Growing with every step.</span>
              </h2>
              <p className="heading-aside">
                Practical experience. Fresh perspectives.
                <br />A foundation to keep building on.
              </p>
            </div>
          </Reveal>
          <div className="timeline">
            {experiences.map((x, idx) => (
              <Reveal key={x.company + "-" + idx} className="timeline-entry">
                <div className="timeline-date">
                  <span>{x.date}</span>
                  <i />
                </div>
                <div className="timeline-content">
                  <span className="eyebrow">{x.role}</span>
                  <h3>
                    {x.company}
                    {x.companySuffix && <span>{x.companySuffix}</span>}
                  </h3>
                  <p className="period">{x.period}</p>
                  <ul>
                    {(x.points || []).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
            <Reveal className="timeline-entry education-timeline">
              <div className="timeline-date">
                <span>{basicDetails.education.period}</span>
                <i />
              </div>
              <div className="timeline-content">
                <span className="eyebrow">EDUCATION & CONTINUOUS LEARNING</span>
                <h3>{basicDetails.education.degree}</h3>
                <p>
                  {basicDetails.education.institution},{" "}
                  {basicDetails.education.location}
                </p>
                <p>{basicDetails.education.timelineSummary}</p>
              </div>
            </Reveal>
          </div>
        </section>
        <section id="achievements" className="section achievements-section">
          <Reveal>
            <SectionLabel number="05">SMALL WINS. FORWARD MOTION.</SectionLabel>
            <div className="section-heading">
              <h2>
                Milestones along
                <br />
                <span className="muted-heading">the way.</span>
              </h2>
              
            </div>
          </Reveal>
          <div className="achievement-grid">
            {achievements.map((item) => (
              <CertificateCard
                key={item.number}
                item={item}
                onPreview={setCertificate}
              />
            ))}
          </div>
          <Reveal className="dsa-block">
            <div>
              <span className="eyebrow">DSA & PROBLEM SOLVING</span>
              <h3>
                Better solutions start
                <br />
                with better questions.
              </h3>
              <p>{basicDetails.dsa.description}</p>
              <a
                className="text-link"
                href={profile.leetcode}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open LeetCode profile <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="dsa-number">
              <Code2 size={24} />
              <motion.strong
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                {basicDetails.dsa.count}<span>+</span>
              </motion.strong>
              <b>{basicDetails.dsa.label}</b>
              
            </div>
          </Reveal>
          <Reveal>
            <GitHubActivity profile={profile} projects={projects} />
          </Reveal>
        </section>
        <section id="resume" className="section resume-section">
          <Reveal>
            <ResumeSection profile={profile} />
          </Reveal>
        </section>
        <section id="contact" className="section contact-section">
          <Reveal className="contact-copy">
            <SectionLabel number="06">LET’S CONNECT</SectionLabel>
            <h2>
              Have an interesting idea?
              <br />
              Let’s build something
              <br />
              <span className="gradient-text">meaningful.</span>
            </h2>
            <p>
              I’m open to software development opportunities, thoughtful
              collaborations, and conversations about what we could build
              together.
            </p>
            <div className="contact-email">
              <a href={"mailto:" + profile.email}>{profile.email}</a>
              <button
                onClick={copy}
                className="icon-button"
                aria-label={copied ? "Email copied" : "Copy email address"}
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
              </button>
            </div>
            <span className="copy-status" role="status">
              {copied
                ? "Email copied to clipboard"
                : copyError
                  ? "Copy unavailable. Select the email address to copy it."
                  : ""}
            </span>
            <div className="contact-location">
              <MapPin size={15} /> {profile.location} <span>·</span>{" "}
              <a href={"tel:" + (profile.phone || "").replace(/\s+/g, "")}>
                {profile.phone}
              </a>
            </div>
            <Socials profile={profile} />
          </Reveal>
          <Reveal className="contact-form-wrap">
            <span className="eyebrow">A NOTE, AN IDEA, A HELLO.</span>
            <ContactForm />
          </Reveal>
        </section>
      </main>
      <footer>
        <div className="footer-top">
          <a href="#home" className="logo">
            MS<span>.</span>
          </a>
          <div>
            <strong>{profile.name}</strong>
            <p>
              Building thoughtful digital experiences, one interaction at a
              time.
            </p>
          </div>
          <a className="text-link" href="#home">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <div>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
            <a
              href={profile.leetcode}
              target="_blank"
              rel="noopener noreferrer"
            >
              LeetCode ↗
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/admin");
              }}
            >
              Admin
            </a>
          </div>
          <span>
            <a href={"mailto:" + profile.email}>{profile.email}</a>
            <span className="footer-star"> · </span>Built with React{" "}
            <span className="footer-star">✳</span> Made with intention.
          </span>
        </div>
      </footer>
      <div className="utility-controls">
        <button
          className="icon-button"
          onClick={() => setEffects((x) => !x)}
          aria-label={
            effects ? "Reduce visual effects" : "Enable visual effects"
          }
          title={effects ? "Reduce visual effects" : "Enable visual effects"}
          aria-pressed={effects}
        >
          <Settings2 size={17} />
        </button>
        {scrolled && (
          <a
            className="icon-button back-top"
            href="#home"
            aria-label="Back to top"
          >
            <ArrowUp size={17} />
          </a>
        )}
      </div>
      {palette && (
        <CommandPalette
          profile={profile}
          onOpenAdmin={() => navigateTo("/admin")}
          onClose={() => setPalette(false)}
        />
      )}
      {certificate && (
        <Modal
          title={certificate.title + " certificate"}
          onClose={() => setCertificate(null)}
          wide
        >
          <div className="certificate-modal">
            <div className="certificate-modal-frame">
              <img
                src={certificate.imageSrc}
                alt={`${certificate.title} certificate`}
                className="certificate-modal-image"
              />
            </div>
            <div className="project-modal-content">
              <span className="eyebrow">
                {certificate.org}
                {certificate.date ? ` · ${certificate.date}` : ""}
              </span>
              <h2>{certificate.title}</h2>
              <p>{certificate.description}</p>
              {certificate.proofLink && (
                <div className="modal-actions">
                  <a
                    className="button primary"
                    href={certificate.proofLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {certificate.proofLabel || "View Certificate"}{" "}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
      {project && (
        <Modal
          title={project.name + " case study"}
          onClose={() => setProject(null)}
          wide
        >
          <ProjectPreviewMedia project={project} />
          <div className="project-modal-content">
            <span className="eyebrow">
              {project.category} · PROJECT OVERVIEW
            </span>
            <h2>{project.name}</h2>
            <p>{project.description}</p>
            <div className="tags">
              {project.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            {!project.image && (
              <small className="preview-note">
                Custom illustration inspired by the project; not a screenshot.
              </small>
            )}
            <div className="modal-actions">
              <a
                className="button primary"
                href={getRepoUrl(profile.github, project.repo)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open repository <Code2 size={17} />
              </a>
              {project.demo && (
                <a
                  className="button secondary"
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo <ArrowUpRight size={17} />
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}
    </MotionConfig>
  );
}
export default App;
