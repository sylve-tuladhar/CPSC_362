import "./Editor.css";
import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

const STORAGE_KEY = "portfolio-customization";
const PROJECT_STORAGE_PREFIX = "portfolio-customization-project-";

const DEFAULT_SETTINGS = {
  template: "Portfolio",
  name: "Alex Morgan",
  logo: "A",
  headline: "Designer & developer creating thoughtful digital experiences.",
  role: "Independent designer & developer",
  about:
    "I build thoughtful digital experiences, visual identities, and products for people with ambitious ideas.",
  location: "Based in Los Angeles, CA",
  email: "hello@alexmorgan.design",
  projects: [
    {
      title: "Brand system",
      type: "Identity / 2026",
      description: "A flexible visual identity for a growing creative studio.",
      link: "https://example.com",
      color: "#e89b86",
    },
    {
      title: "Digital product",
      type: "Product design / 2025",
      description: "A calm, useful product experience for everyday work.",
      link: "https://example.com",
      color: "#1b3159",
    },
    {
      title: "Editorial objects",
      type: "Art direction / 2025",
      description: "An exploration of image, type, and physical materials.",
      link: "https://example.com",
      color: "#9caf88",
    },
  ],
  accent: "#6d28d9",
  background: "#ffffff",
  fontColor: "#24212b",
  font: "Arial, sans-serif",
  palette: ["#6d28d9", "#24212b", "#ffffff", "#c4c1b3"],
};

const TEMPLATE_STYLE_BY_NAME = {
  "Minimal Studio": "minimal",
  "Creative Zine": "zine",
  "Clean Portfolio": "clean",
  "Visual Story": "visual",
  "Bold Type": "bold",
  "Soft Grid": "grid",
  Portfolio: "minimal",
};
const TEMPLATE_STYLES = Object.values(TEMPLATE_STYLE_BY_NAME);
const TEMPLATE_NAME_BY_STYLE = Object.fromEntries(
  Object.entries(TEMPLATE_STYLE_BY_NAME)
    .filter(([name]) => name !== "Portfolio")
    .map(([name, style]) => [style, name]),
);

const TEMPLATE_DEFAULTS = {
  "Minimal Studio": {
    ...DEFAULT_SETTINGS,
    template: "Minimal Studio",
    headline: "Design Create Capture",
    accent: "#9caf88",
    background: "#eae8e3",
    fontColor: "#26302a",
    palette: ["#9caf88", "#e89b86", "#1b3159", "#c4c1b3"],
    font: "Georgia, serif",
  },
  "Creative Zine": {
    ...DEFAULT_SETTINGS,
    template: "Creative Zine",
    headline: "GOOD IDEAS TAKE SHAPE",
    accent: "#18314f",
    background: "#18314f",
    fontColor: "#f6dcd4",
    palette: ["#18314f", "#e07a5f", "#6193b0", "#315b45"],
  },
  "Clean Portfolio": {
    ...DEFAULT_SETTINGS,
    template: "Clean Portfolio",
    headline: "Selected Work",
    accent: "#e9d8a6",
    background: "#f8faf6",
    fontColor: "#192a56",
    font: "Arial, sans-serif",
    palette: ["#e9d8a6", "#b5836b", "#192a56", "#c9c5b5"],
  },
  "Visual Story": {
    ...DEFAULT_SETTINGS,
    template: "Visual Story",
    headline: "Visual Stories",
    accent: "#e78c73",
    background: "#1e596c",
    fontColor: "#ffffff",
    palette: ["#1e596c", "#e78c73", "#5b80a5", "#424d49"],
    font: "Georgia, serif",
  },
  "Bold Type": {
    ...DEFAULT_SETTINGS,
    template: "Bold Type",
    headline: "DESIGN FOR A BRIGHTER TOMORROW",
    accent: "#183153",
    background: "#e8795b",
    fontColor: "#183153",
    palette: ["#183153", "#e8795b", "#a5c9bd", "#314c44"],
  },
  "Soft Grid": {
    ...DEFAULT_SETTINGS,
    template: "Soft Grid",
    headline: "Simple Ideas Last Longer",
    accent: "#63818a",
    background: "#e2e5ff",
    fontColor: "#24345a",
    palette: ["#63818a", "#f0b79e", "#24345a", "#191919"],
  },
  Portfolio: DEFAULT_SETTINGS,
};

const FONT_OPTIONS = [
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Trebuchet MS", value: "Trebuchet MS, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "Times New Roman, serif" },
  { label: "ui-monospace", value: "ui-monospace, monospace" },
  { label: "Courier New", value: "Courier New, monospace" },
];

function getStorageKey(projectId) {
  return projectId ? `${PROJECT_STORAGE_PREFIX}${projectId}` : STORAGE_KEY;
}

function getTemplateDefaults(templateName) {
  return TEMPLATE_DEFAULTS[templateName] || {
    ...DEFAULT_SETTINGS,
    template: templateName || DEFAULT_SETTINGS.template,
  };
}

function isValidColor(value) {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
}

function getTemplateStyle(templateName) {
  if (TEMPLATE_STYLES.includes(templateName)) return templateName;
  return TEMPLATE_STYLE_BY_NAME[templateName] || "minimal";
}

function getSavedSettings(parsed, templateName) {
  const templateDefaults = getTemplateDefaults(templateName);

  return {
    template:
      templateName ||
      (typeof parsed.template === "string"
        ? parsed.template
        : templateDefaults.template),
    name: typeof parsed.name === "string" ? parsed.name : templateDefaults.name,
    logo:
      typeof parsed.logo === "string" && parsed.logo.trim()
        ? parsed.logo
        : templateDefaults.logo,
    headline:
      typeof parsed.headline === "string"
        ? parsed.headline
        : templateDefaults.headline,
    role: typeof parsed.role === "string" ? parsed.role : templateDefaults.role,
    about:
      typeof parsed.about === "string" ? parsed.about : templateDefaults.about,
    location:
      typeof parsed.location === "string"
        ? parsed.location
        : templateDefaults.location,
    email:
      typeof parsed.email === "string" ? parsed.email : templateDefaults.email,
    projects: Array.isArray(parsed.projects)
      ? parsed.projects.map((project, index) => ({
          title:
            typeof project?.title === "string"
              ? project.title
              : templateDefaults.projects[index]?.title || "Selected project",
          type:
            typeof project?.type === "string"
              ? project.type
              : templateDefaults.projects[index]?.type || "Project / 2026",
          description:
            typeof project?.description === "string"
              ? project.description
              : templateDefaults.projects[index]?.description || "",
          link:
            typeof project?.link === "string"
              ? project.link
              : templateDefaults.projects[index]?.link || "",
          color: isValidColor(project?.color)
            ? project.color
            : templateDefaults.projects[index]?.color || "#e89b86",
        }))
      : templateDefaults.projects,
    accent: isValidColor(parsed.accent)
      ? parsed.accent
      : templateDefaults.accent,
    background: isValidColor(parsed.background)
      ? parsed.background
      : templateDefaults.background,
    fontColor: isValidColor(parsed.fontColor)
      ? parsed.fontColor
      : templateDefaults.fontColor,
    font: FONT_OPTIONS.some((option) => option.value === parsed.font)
      ? parsed.font
      : templateDefaults.font,
    palette: templateDefaults.palette,
  };
}

function PortfolioContactDialog({ variant, creatorName, creatorEmail, accent, onClose }) {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const subject = encodeURIComponent(`Portfolio inquiry from ${senderName}`);
    const body = encodeURIComponent(
      `Name: ${senderName}\nEmail: ${senderEmail}\n\n${message}`,
    );
    window.location.href = `mailto:${creatorEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <div
      className="portfolio-contact-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`portfolio-contact-dialog portfolio-contact-dialog-${variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-contact-title"
        style={{ "--contact-accent": accent }}
      >
        <div className="portfolio-contact-header">
          <div>
            <p className="portfolio-contact-kicker">Leave a note for {creatorName}</p>
            <h2 id="portfolio-contact-title">Let’s get in touch.</h2>
          </div>
          <button
            type="button"
            className="portfolio-contact-close"
            onClick={onClose}
            aria-label="Close contact form"
          >
            ×
          </button>
        </div>
        <p className="portfolio-contact-recipient">
          Your message will be addressed to <strong>{creatorEmail}</strong>.
        </p>
        <form className="portfolio-contact-form" onSubmit={handleSubmit}>
          <label className="portfolio-contact-field">
            Your name
            <input
              autoComplete="name"
              autoFocus
              maxLength={100}
              required
              value={senderName}
              onChange={(event) => setSenderName(event.target.value)}
            />
          </label>
          <label className="portfolio-contact-field">
            Your email
            <input
              autoComplete="email"
              type="email"
              maxLength={254}
              required
              value={senderEmail}
              onChange={(event) => setSenderEmail(event.target.value)}
            />
          </label>
          <label className="portfolio-contact-field">
            Message
            <textarea
              rows={5}
              maxLength={2000}
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>
          <button className="portfolio-contact-submit" type="submit">
            Continue to email app ↗
          </button>
          <p className="portfolio-contact-note">
            Your email app will open with this message ready to review and send.
          </p>
        </form>
      </section>
    </div>
  );
}

function MinimalStudioEditor({
  settings,
  updateSetting,
  updateProject,
  resetSettings,
  storageError,
}) {
  const firstLetter = settings.name.trim().charAt(0).toUpperCase() || "A";
  const logoMark = settings.logo.trim() || firstLetter;
  const [expandedProject, setExpandedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const activeProject =
    expandedProject === null ? null : settings.projects[expandedProject];

  return (
    <section className="minimal-workspace" aria-labelledby="editor-title">
      <header className="minimal-workspace-header">
        <div>
          <p className="minimal-workspace-kicker">Minimal Studio / Editor</p>
          <h1 id="editor-title">
            Shape your <em>portfolio.</em>
          </h1>
        </div>
        <div className="minimal-workspace-actions">
          <Link className="minimal-text-link" to="/your-projects">
            Your Projects
          </Link>
          <Link className="minimal-save-button" to="/homepage">
            Done editing
          </Link>
        </div>
      </header>

      <div className="minimal-workspace-grid">
        <form
          className="minimal-controls"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="minimal-controls-heading">
            <span className="minimal-control-number">01</span>
            <div>
              <h2>Introduction</h2>
              <p>Tell visitors who you are and what you make.</p>
            </div>
          </div>
          <label className="minimal-field">
            Name
            <input
              name="name"
              value={settings.name}
              onChange={updateSetting}
              maxLength={60}
            />
          </label>
          <label className="minimal-field">
            Logo mark
            <input
              name="logo"
              value={settings.logo}
              onChange={updateSetting}
              aria-describedby="logo-mark-help"
            />
            <span id="logo-mark-help" className="minimal-field-help">
              Use your studio name or mark.
            </span>
          </label>
          <label className="minimal-field">
            Role
            <input
              name="role"
              value={settings.role}
              onChange={updateSetting}
              maxLength={80}
            />
          </label>
          <label className="minimal-field">
            Intro
            <textarea
              name="headline"
              value={settings.headline}
              onChange={updateSetting}
              rows={3}
              maxLength={180}
            />
          </label>

          <div className="minimal-controls-heading minimal-selected-work-heading">
            <span className="minimal-control-number">02</span>
            <div>
              <h2>Selected work</h2>
              <p>Give your best projects a place to shine.</p>
            </div>
          </div>
          {settings.projects.map((project, index) => (
            <div
              className="minimal-project-control minimal-selected-work-control"
              key={index}
            >
              <button
                type="button"
                className="minimal-project-toggle"
                aria-expanded={expandedProject === index}
                onClick={() =>
                  setExpandedProject(
                    expandedProject === index ? null : index,
                  )
                }
              >
                <span>0{index + 1}</span>
                <span className="minimal-project-toggle-title">
                  {project.title}
                </span>
                <span>{expandedProject === index ? "Hide details" : "Edit details"} ↗</span>
              </button>
            </div>
          ))}

          <div className="minimal-controls-heading">
            <span className="minimal-control-number">03</span>
            <div>
              <h2>About & contact</h2>
              <p>Make it easy for the right people to reach you.</p>
            </div>
          </div>
          <label className="minimal-field">
            About
            <textarea
              name="about"
              value={settings.about}
              onChange={updateSetting}
              rows={4}
              maxLength={240}
            />
          </label>
          <label className="minimal-field">
            Location
            <input
              name="location"
              value={settings.location}
              onChange={updateSetting}
              maxLength={80}
            />
          </label>
          <label className="minimal-field">
            Email
            <input
              name="email"
              type="email"
              value={settings.email}
              onChange={updateSetting}
              maxLength={100}
            />
          </label>

          <div className="minimal-controls-heading">
            <span className="minimal-control-number">04</span>
            <div>
              <h2>Studio style</h2>
              <p>Choose the feeling of your page.</p>
            </div>
          </div>
          <div className="minimal-style-controls">
            <label className="minimal-color-field">
              Accent
              <input
                name="accent"
                type="color"
                value={settings.accent}
                onChange={updateSetting}
              />
            </label>
            <label className="minimal-color-field">
              Canvas
              <input
                name="background"
                type="color"
                value={settings.background}
                onChange={updateSetting}
              />
            </label>
          </div>
          <button className="minimal-reset" type="button" onClick={resetSettings}>
            Reset to template defaults
          </button>
          {storageError && (
            <p className="storage-error" role="alert">
              {storageError}
            </p>
          )}
        </form>

        <section
          className="minimal-site-canvas"
          aria-label="Minimal Studio portfolio preview"
          style={{
            "--minimal-accent": settings.accent,
            "--minimal-background": settings.background,
            "--minimal-text": "#26302a",
          }}
        >
          <nav className="minimal-site-nav">
            <a href="#minimal-home" className="minimal-site-logo">
              {logoMark}.
            </a>
            <div>
              <a href="#minimal-work">Work</a>
              <a href="#minimal-about">About</a>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={contactOpen}
              >
                Contact
              </button>
            </div>
          </nav>
          <main>
            <section id="minimal-home" className="minimal-site-hero">
              <p className="minimal-site-label">{settings.role}</p>
              <h2>{settings.name || "Your name"}</h2>
              <p className="minimal-site-intro">{settings.headline}</p>
              <a className="minimal-site-arrow" href="#minimal-work">
                Scroll to explore <span>↓</span>
              </a>
            </section>
            <section id="minimal-work" className="minimal-site-work">
              <div className="minimal-site-section-title">
                <span>01 — Selected work</span>
                <span>Recent projects</span>
              </div>
              <div className="minimal-site-projects">
                {settings.projects.map((project, index) => (
                  <article className="minimal-site-project" key={`${project.title}-${index}`}>
                    <div
                      className="minimal-site-project-art"
                      style={{ backgroundColor: project.color }}
                    >
                      <span>0{index + 1}</span>
                      <button
                        type="button"
                        className="minimal-project-open"
                        onClick={() => setExpandedProject(index)}
                        aria-label={`Edit ${project.title}`}
                      >
                        ↗
                      </button>
                    </div>
                    <div className="minimal-site-project-meta">
                      <h3>{project.title}</h3>
                      <p>{project.type}</p>
                      <p className="minimal-site-project-description">
                        {project.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <section id="minimal-about" className="minimal-site-about">
              <div className="minimal-site-section-title">
                <span>02 — A little about me</span>
              </div>
              <p>{settings.about}</p>
              <div className="minimal-site-contact-row">
                <span>{settings.location}</span>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </div>
            </section>
          </main>
          <footer className="minimal-site-footer">
            <span>© 2026 {settings.name}</span>
            <span>Built with intention.</span>
          </footer>
        </section>
      </div>
      {activeProject && (
        <div className="project-editor-overlay">
          <section
            className="project-editor-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-editor-title"
          >
            <div className="project-editor-dialog-header">
              <div>
                <p className="minimal-workspace-kicker">
                  Project {String(expandedProject + 1).padStart(2, "0")}
                </p>
                <h2 id="project-editor-title">Edit project</h2>
              </div>
              <button
                type="button"
                className="project-editor-close"
                onClick={() => setExpandedProject(null)}
                aria-label="Close project editor"
              >
                ×
              </button>
            </div>
            <p className="project-editor-description">
              Add the details visitors should see when they explore this work.
            </p>
            <div className="project-editor-fields">
              <label className="minimal-field">
                Project title
                <input
                  value={activeProject.title}
                  onChange={(event) =>
                    updateProject(expandedProject, "title", event.target.value)
                  }
                />
              </label>
              <label className="minimal-field">
                Category / year
                <input
                  value={activeProject.type}
                  onChange={(event) =>
                    updateProject(expandedProject, "type", event.target.value)
                  }
                />
              </label>
              <label className="minimal-field">
                Description
                <textarea
                  value={activeProject.description}
                  onChange={(event) =>
                    updateProject(
                      expandedProject,
                      "description",
                      event.target.value,
                    )
                  }
                  rows={5}
                />
              </label>
              <label className="minimal-field">
                Project link
                <input
                  type="url"
                  value={activeProject.link}
                  onChange={(event) =>
                    updateProject(expandedProject, "link", event.target.value)
                  }
                  placeholder="https://"
                />
              </label>
              <label className="project-editor-color">
                Project color
                <input
                  type="color"
                  value={activeProject.color}
                  onChange={(event) =>
                    updateProject(expandedProject, "color", event.target.value)
                  }
                />
              </label>
            </div>
            <button
              type="button"
              className="project-editor-done"
              onClick={() => setExpandedProject(null)}
            >
              Save project
            </button>
          </section>
        </div>
      )}
      {contactOpen && (
        <PortfolioContactDialog
          variant="minimal"
          creatorName={settings.name}
          creatorEmail={settings.email}
          accent={settings.accent}
          onClose={() => setContactOpen(false)}
        />
      )}
    </section>
  );
}

function CreativeZineEditor({
  settings,
  updateSetting,
  updateProject,
  resetSettings,
  storageError,
}) {
  const firstLetter = settings.name.trim().charAt(0).toUpperCase() || "A";
  const logoMark = settings.logo.trim() || firstLetter;
  const [expandedProject, setExpandedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const activeProject =
    expandedProject === null ? null : settings.projects[expandedProject];

  return (
    <section className="zine-workspace" aria-labelledby="editor-title">
      <header className="zine-workspace-header">
        <div>
          <p className="zine-workspace-kicker">Creative Zine / Editor</p>
          <h1 id="editor-title">
            Showcase your <em>creativity.</em>
          </h1>
        </div>
        <div className="zine-workspace-actions">
          <Link className="zine-text-link" to="/your-projects">
            Your Projects
          </Link>
          <Link className="zine-save-button" to="/homepage">
            Done editing
          </Link>
        </div>
      </header>

      <div className="zine-workspace-grid">
        <form
          className="zine-controls"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="zine-controls-heading">
            <span className="zine-control-number">01</span>
            <div>
              <h2>The byline</h2>
              <p>Introduce the mind behind the work.</p>
            </div>
          </div>
          <label className="zine-field">
            Name
            <input
              name="name"
              value={settings.name}
              onChange={updateSetting}
              maxLength={60}
            />
          </label>
          <label className="zine-field">
            Logo mark
            <input
              name="logo"
              value={settings.logo}
              onChange={updateSetting}
              aria-describedby="zine-logo-help"
            />
            <span id="zine-logo-help" className="zine-field-help">
              A name, monogram, or mark for your masthead.
            </span>
          </label>
          <label className="zine-field">
            Role
            <input
              name="role"
              value={settings.role}
              onChange={updateSetting}
              maxLength={80}
            />
          </label>
          <label className="zine-field">
            Cover line
            <textarea
              name="headline"
              value={settings.headline}
              onChange={updateSetting}
              rows={3}
              maxLength={180}
            />
          </label>

          <div className="zine-controls-heading">
            <span className="zine-control-number">02</span>
            <div>
              <h2>Inside this issue</h2>
              <p>Pick the projects that deserve the spotlight.</p>
            </div>
          </div>
          {settings.projects.map((project, index) => (
            <div className="zine-project-control" key={index}>
              <span>0{index + 1}</span>
              <strong>{project.title}</strong>
              <button
                type="button"
                onClick={() => setExpandedProject(index)}
                aria-label={`Edit ${project.title}`}
              >
                Edit ↗
              </button>
            </div>
          ))}

          <div className="zine-controls-heading">
            <span className="zine-control-number">03</span>
            <div>
              <h2>Notes & contact</h2>
              <p>Leave readers with a little more to discover.</p>
            </div>
          </div>
          <label className="zine-field">
            About
            <textarea
              name="about"
              value={settings.about}
              onChange={updateSetting}
              rows={4}
              maxLength={240}
            />
          </label>
          <label className="zine-field">
            Location
            <input
              name="location"
              value={settings.location}
              onChange={updateSetting}
              maxLength={80}
            />
          </label>
          <label className="zine-field">
            Email
            <input
              name="email"
              type="email"
              value={settings.email}
              onChange={updateSetting}
              maxLength={100}
            />
          </label>

          <div className="zine-controls-heading">
            <span className="zine-control-number">04</span>
            <div>
              <h2>Ink & paper</h2>
              <p>Set the palette for your next edition.</p>
            </div>
          </div>
          <div className="zine-style-controls">
            <label className="zine-color-field">
              Accent ink
              <input
                name="accent"
                type="color"
                value={settings.accent}
                onChange={updateSetting}
              />
            </label>
            <label className="zine-color-field">
              Paper
              <input
                name="background"
                type="color"
                value={settings.background}
                onChange={updateSetting}
              />
            </label>
          </div>
          <button className="zine-reset" type="button" onClick={resetSettings}>
            Reset to template defaults
          </button>
          {storageError && (
            <p className="storage-error" role="alert">
              {storageError}
            </p>
          )}
        </form>

        <section
          className="zine-site-canvas"
          aria-label="Creative Zine portfolio preview"
          style={{
            "--zine-accent": settings.accent,
            "--zine-paper": settings.background,
            "--zine-ink": settings.fontColor,
            "--zine-font": settings.font,
          }}
        >
          <nav className="zine-site-nav">
            <a href="#zine-home" className="zine-site-logo">
              {logoMark}<span>.</span>
            </a>
            <span className="zine-site-edition">Independent creative / Vol. 01</span>
            <div>
              <a href="#zine-work">Work</a>
              <a href="#zine-about">About</a>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={contactOpen}
              >
                Say hello ↗
              </button>
            </div>
          </nav>
          <main>
            <section id="zine-home" className="zine-site-hero">
              <div className="zine-hero-copy">
                <p className="zine-site-label">{settings.role}</p>
                <h2>
                  {settings.name || "Your name"}
                  <span>in progress.</span>
                </h2>
                <p className="zine-site-intro">{settings.headline}</p>
                <a className="zine-site-arrow" href="#zine-work">
                  Flip through <span>↓</span>
                </a>
              </div>
              <div className="zine-hero-art" aria-hidden="true">
                <span className="zine-art-sun" />
                <span className="zine-art-cutout">JUST MAKE<br />IT</span>
                <span className="zine-art-caption">Ideas take shape<br />when you let them.</span>
              </div>
              <span className="zine-hero-index">A collection of artistic things / 2026</span>
            </section>

            <section id="zine-work" className="zine-site-work">
              <div className="zine-site-section-title">
                <span>01 — The work</span>
                <span>Selected projects / Issue 001</span>
              </div>
              <div className="zine-site-projects">
                {settings.projects.map((project, index) => (
                  <article
                    className={`zine-site-project zine-project-${index + 1}`}
                    key={`${project.title}-${index}`}
                  >
                    <div
                      className="zine-site-project-art"
                      style={{ backgroundColor: project.color }}
                    >
                      <span className="zine-project-number">
                        NO. 0{index + 1}
                      </span>
                      <span className="zine-project-art-mark" aria-hidden="true">
                        {index === 0 ? "✳" : index === 1 ? "◒" : "✦"}
                      </span>
                      <button
                        type="button"
                        className="zine-project-open"
                        onClick={() => setExpandedProject(index)}
                        aria-label={`Edit ${project.title}`}
                      >
                        ↗
                      </button>
                    </div>
                    <div className="zine-site-project-meta">
                      <span>{project.type}</span>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section id="zine-about" className="zine-site-about">
              <span className="zine-about-index">02 / The maker</span>
              <p>{settings.about}</p>
              <div className="zine-site-contact-row">
                <span>{settings.location}</span>
                <a href={`mailto:${settings.email}`}>{settings.email} ↗</a>
              </div>
            </section>
          </main>
          <footer className="zine-site-footer">
            <span>© 2026 {settings.name}</span>
            <span>Made by hand, shared with the world.</span>
          </footer>
        </section>
      </div>

      {activeProject && (
        <div className="zine-project-editor-overlay">
          <section
            className="zine-project-editor-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="zine-project-editor-title"
          >
            <div className="zine-project-dialog-header">
              <div>
                <p className="zine-workspace-kicker">
                  Project {String(expandedProject + 1).padStart(2, "0")}
                </p>
                <h2 id="zine-project-editor-title">Edit this feature</h2>
              </div>
              <button
                type="button"
                className="zine-project-close"
                onClick={() => setExpandedProject(null)}
                aria-label="Close project editor"
              >
                ×
              </button>
            </div>
            <p className="zine-project-description">
              Add the details readers should see when they open this story.
            </p>
            <div className="zine-project-fields">
              <label className="zine-field">
                Project title
                <input
                  value={activeProject.title}
                  onChange={(event) =>
                    updateProject(expandedProject, "title", event.target.value)
                  }
                />
              </label>
              <label className="zine-field">
                Category / year
                <input
                  value={activeProject.type}
                  onChange={(event) =>
                    updateProject(expandedProject, "type", event.target.value)
                  }
                />
              </label>
              <label className="zine-field">
                Description
                <textarea
                  value={activeProject.description}
                  onChange={(event) =>
                    updateProject(
                      expandedProject,
                      "description",
                      event.target.value,
                    )
                  }
                  rows={5}
                />
              </label>
              <label className="zine-field">
                Project link
                <input
                  type="url"
                  value={activeProject.link}
                  onChange={(event) =>
                    updateProject(expandedProject, "link", event.target.value)
                  }
                  placeholder="https://"
                />
              </label>
              <label className="zine-project-color">
                Project color
                <input
                  type="color"
                  value={activeProject.color}
                  onChange={(event) =>
                    updateProject(expandedProject, "color", event.target.value)
                  }
                />
              </label>
            </div>
            <button
              type="button"
              className="zine-project-done"
              onClick={() => setExpandedProject(null)}
            >
              Save feature
            </button>
          </section>
        </div>
      )}
      {contactOpen && (
        <PortfolioContactDialog
          variant="zine"
          creatorName={settings.name}
          creatorEmail={settings.email}
          accent={settings.accent}
          onClose={() => setContactOpen(false)}
        />
      )}
    </section>
  );
}

const SHOWCASE_EDITOR_COPY = {
  clean: {
    kicker: "Clean Portfolio / Editor",
    title: "Present your work with clarity.",
    intro: "Build a polished home for the work you want people to remember.",
    projects: "Selected work",
    projectsIntro: "Add context to the projects you are proud of.",
    about: "A little about you",
    aboutIntro: "Help visitors understand how you work.",
    style: "Visual direction",
    styleIntro: "Fine-tune the colors and typography.",
    heroLabel: "Selected work / 2026",
    artLabel: "DESIGN / 01",
  },
  visual: {
    kicker: "Visual Story / Editor",
    title: "Let the visuals tell your story.",
    intro: "Shape an image-led portfolio with a little room for the story behind it.",
    projects: "Visual stories",
    projectsIntro: "Choose the projects that best show your point of view.",
    about: "Behind the work",
    aboutIntro: "Add the notes and contact details that complete your story.",
    style: "Color & type",
    styleIntro: "Set the tone for your visual world.",
    heroLabel: "A collection of visual work",
    artLabel: "STORY / 01",
  },
  bold: {
    kicker: "Bold Type / Editor",
    title: "Make a statement with your work.",
    intro: "Lead with a confident introduction and let every project make an impact.",
    projects: "Big ideas",
    projectsIntro: "Give each project a strong title and a clear point of view.",
    about: "The person behind it",
    aboutIntro: "Share a little context and a way to get in touch.",
    style: "Color & type",
    styleIntro: "Turn up the contrast to make the page your own.",
    heroLabel: "Independent creative / 2026",
    artLabel: "MAKE / 01",
  },
  grid: {
    kicker: "Soft Grid / Editor",
    title: "Bring your ideas into focus.",
    intro: "Arrange your projects in a calm, considered portfolio grid.",
    projects: "Selected projects",
    projectsIntro: "Add details to the work visitors should see first.",
    about: "About the creator",
    aboutIntro: "Introduce yourself and make it easy to connect.",
    style: "Grid style",
    styleIntro: "Choose the colors and type that suit your work.",
    heroLabel: "Design & direction",
    artLabel: "PROJECT / 01",
  },
};

function ShowcasePortfolioCanvas({
  variant,
  settings,
  copy,
  expandedProject,
  contactOpen,
  onContact,
  onEditProject,
}) {
  const firstLetter = settings.name.trim().charAt(0).toUpperCase() || "A";
  const logoMark = settings.logo.trim() || firstLetter;

  return (
    <section
      className={`showcase-site-canvas showcase-site-canvas-${variant}`}
      aria-label={`${settings.template} portfolio preview`}
      style={{
        "--showcase-accent": settings.accent,
        "--showcase-background": settings.background,
        "--showcase-text": settings.fontColor,
        "--showcase-font": settings.font,
      }}
    >
      <nav className="showcase-site-nav">
        <a href="#showcase-home" className="showcase-site-logo">
          {logoMark}<span>.</span>
        </a>
        <div>
          <a href="#showcase-work">Work</a>
          <a href="#showcase-about">About</a>
          <button
            type="button"
            onClick={onContact}
            aria-haspopup="dialog"
            aria-expanded={contactOpen}
          >
            Contact ↗
          </button>
        </div>
      </nav>

      <main>
        <header id="showcase-home" className="showcase-site-hero">
          <div className="showcase-hero-copy">
            <p className="showcase-site-label">{settings.role}</p>
            <h2>{settings.name || "Your name"}</h2>
            <p className="showcase-site-intro">{settings.headline}</p>
            <a className="showcase-site-link" href="#showcase-work">
              Explore the work <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="showcase-hero-art" aria-hidden="true">
            <span className="showcase-hero-art-mark">{logoMark}</span>
            <span className="showcase-hero-art-label">{copy.artLabel}</span>
          </div>
          <span className="showcase-hero-index">{copy.heroLabel}</span>
        </header>

        <section id="showcase-work" className="showcase-site-work">
          <div className="showcase-section-title">
            <span>{copy.projects}</span>
            <span>01 — 0{settings.projects.length}</span>
          </div>
          <div className="showcase-site-projects">
            {settings.projects.map((project, index) => (
              <article
                className="showcase-site-project"
                key={`${project.title}-${index}`}
              >
                <div
                  className="showcase-project-art"
                  style={{ backgroundColor: project.color }}
                >
                  <span>0{index + 1}</span>
                  <button
                    type="button"
                    onClick={() => onEditProject(index)}
                    aria-label={`Edit ${project.title}`}
                    aria-haspopup="dialog"
                    aria-expanded={expandedProject === index}
                  >
                    Edit ↗
                  </button>
                </div>
                <div className="showcase-project-meta">
                  <span>{project.type}</span>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="showcase-about" className="showcase-site-about">
          <span className="showcase-about-label">{copy.about}</span>
          <p>{settings.about}</p>
          <div className="showcase-contact-row">
            <span>{settings.location}</span>
            <a href={`mailto:${settings.email}`}>{settings.email} ↗</a>
          </div>
        </section>
      </main>

      <footer className="showcase-site-footer">
        <span>© 2026 {settings.name}</span>
        <span>{settings.template}</span>
      </footer>
    </section>
  );
}

function ShowcaseProjectDialog({
  variant,
  project,
  projectIndex,
  updateProject,
  onClose,
}) {
  if (!project) return null;

  return (
    <div
      className="project-editor-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`project-editor-dialog showcase-project-editor-dialog showcase-project-editor-dialog-${variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="showcase-project-editor-title"
      >
        <div className="project-editor-dialog-header">
          <div>
            <p className="showcase-workspace-kicker">
              Project {String(projectIndex + 1).padStart(2, "0")}
            </p>
            <h2 id="showcase-project-editor-title">Edit project</h2>
          </div>
          <button
            type="button"
            className="project-editor-close"
            onClick={onClose}
            aria-label="Close project editor"
          >
            ×
          </button>
        </div>
        <p className="project-editor-description">
          Add the details visitors should see when they explore this work.
        </p>
        <div className="showcase-project-fields">
          <label className="showcase-field">
            Project title
            <input
              value={project.title}
              onChange={(event) =>
                updateProject(projectIndex, "title", event.target.value)
              }
            />
          </label>
          <label className="showcase-field">
            Category / year
            <input
              value={project.type}
              onChange={(event) =>
                updateProject(projectIndex, "type", event.target.value)
              }
            />
          </label>
          <label className="showcase-field">
            Description
            <textarea
              rows={5}
              value={project.description}
              onChange={(event) =>
                updateProject(projectIndex, "description", event.target.value)
              }
            />
          </label>
          <label className="showcase-field">
            Project link
            <input
              type="url"
              value={project.link}
              onChange={(event) =>
                updateProject(projectIndex, "link", event.target.value)
              }
              placeholder="https://"
            />
          </label>
          <label className="showcase-color-field">
            Project color
            <input
              type="color"
              value={project.color}
              onChange={(event) =>
                updateProject(projectIndex, "color", event.target.value)
              }
            />
          </label>
        </div>
        <button
          type="button"
          className="project-editor-done showcase-project-editor-done"
          onClick={onClose}
        >
          Save project
        </button>
      </section>
    </div>
  );
}

function ShowcaseTemplateEditor({
  variant,
  settings,
  updateSetting,
  updateProject,
  resetSettings,
  storageError,
}) {
  const [expandedProject, setExpandedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const copy = SHOWCASE_EDITOR_COPY[variant];
  const activeProject =
    expandedProject === null ? null : settings.projects[expandedProject];

  function editProject(index) {
    setExpandedProject(index);
  }

  return (
    <section
      className={`editor-page showcase-editor-page showcase-editor-page-${variant}`}
      style={{
        "--showcase-accent": settings.accent,
        "--showcase-background": settings.background,
        "--showcase-text": settings.fontColor,
        "--showcase-font": settings.font,
      }}
    >
      <div className={`showcase-workspace showcase-workspace-${variant}`}>
        <header className="showcase-workspace-header">
          <div>
            <p className="showcase-workspace-kicker">{copy.kicker}</p>
            <h1>{copy.title}</h1>
            <p className="showcase-workspace-intro">{copy.intro}</p>
          </div>
          <div className="showcase-workspace-actions">
            <Link to="/your-projects">Your Projects</Link>
            <Link to="/homepage">Done editing</Link>
          </div>
        </header>

        <div className="showcase-workspace-layout">
          <form
            className="showcase-controls"
            onSubmit={(event) => event.preventDefault()}
          >
            <section className="showcase-control-section">
              <div className="showcase-control-heading">
                <span>01</span>
                <div>
                  <h2>Introduction</h2>
                  <p>Start with the details people should know about you.</p>
                </div>
              </div>
              <label className="showcase-field">
                Name
                <input
                  name="name"
                  value={settings.name}
                  onChange={updateSetting}
                  maxLength={60}
                />
              </label>
              <label className="showcase-field">
                Logo mark
                <input
                  name="logo"
                  value={settings.logo}
                  onChange={updateSetting}
                  maxLength={30}
                />
              </label>
              <label className="showcase-field">
                Role
                <input
                  name="role"
                  value={settings.role}
                  onChange={updateSetting}
                  maxLength={80}
                />
              </label>
              <label className="showcase-field">
                Introduction
                <textarea
                  name="headline"
                  value={settings.headline}
                  onChange={updateSetting}
                  rows={3}
                  maxLength={180}
                />
              </label>
            </section>

            <section className="showcase-control-section">
              <div className="showcase-control-heading">
                <span>02</span>
                <div>
                  <h2>{copy.projects}</h2>
                  <p>{copy.projectsIntro}</p>
                </div>
              </div>
              {settings.projects.map((project, index) => (
                <div
                  className="showcase-project-control"
                  key={index}
                >
                  <button
                    type="button"
                    className="showcase-project-toggle"
                    aria-expanded={expandedProject === index}
                    onClick={() =>
                      setExpandedProject(
                        expandedProject === index ? null : index,
                      )
                    }
                  >
                    <span>0{index + 1}</span>
                    <strong>{project.title}</strong>
                    <span>Edit ↗</span>
                  </button>
                </div>
              ))}
            </section>

            <section className="showcase-control-section">
              <div className="showcase-control-heading">
                <span>03</span>
                <div>
                  <h2>{copy.about}</h2>
                  <p>{copy.aboutIntro}</p>
                </div>
              </div>
              <label className="showcase-field">
                About
                <textarea
                  name="about"
                  value={settings.about}
                  onChange={updateSetting}
                  rows={4}
                  maxLength={240}
                />
              </label>
              <label className="showcase-field">
                Location
                <input
                  name="location"
                  value={settings.location}
                  onChange={updateSetting}
                  maxLength={80}
                />
              </label>
              <label className="showcase-field">
                Email
                <input
                  name="email"
                  type="email"
                  value={settings.email}
                  onChange={updateSetting}
                  maxLength={100}
                />
              </label>
            </section>

            <section className="showcase-control-section">
              <div className="showcase-control-heading">
                <span>04</span>
                <div>
                  <h2>{copy.style}</h2>
                  <p>{copy.styleIntro}</p>
                </div>
              </div>
              <div className="showcase-style-controls">
                <label className="showcase-color-field">
                  Accent
                  <input
                    name="accent"
                    type="color"
                    value={settings.accent}
                    onChange={updateSetting}
                  />
                </label>
                <label className="showcase-color-field">
                  Background
                  <input
                    name="background"
                    type="color"
                    value={settings.background}
                    onChange={updateSetting}
                  />
                </label>
                <label className="showcase-color-field">
                  Text
                  <input
                    name="fontColor"
                    type="color"
                    value={settings.fontColor}
                    onChange={updateSetting}
                  />
                </label>
              </div>
              <label className="showcase-field">
                Font style
                <select
                  name="font"
                  value={settings.font}
                  onChange={updateSetting}
                >
                  {FONT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <button
              className="showcase-reset"
              type="button"
              onClick={resetSettings}
            >
              Reset to template defaults
            </button>
            {storageError && (
              <p className="storage-error" role="alert">
                {storageError}
              </p>
            )}
          </form>

          <ShowcasePortfolioCanvas
            variant={variant}
            settings={settings}
            copy={copy}
            expandedProject={expandedProject}
            contactOpen={contactOpen}
            onContact={() => setContactOpen(true)}
            onEditProject={editProject}
          />
        </div>
      </div>
      {activeProject && (
        <ShowcaseProjectDialog
          variant={variant}
          project={activeProject}
          projectIndex={expandedProject}
          updateProject={updateProject}
          onClose={() => setExpandedProject(null)}
        />
      )}
      {contactOpen && (
        <PortfolioContactDialog
          variant={variant}
          creatorName={settings.name}
          creatorEmail={settings.email}
          accent={settings.accent}
          onClose={() => setContactOpen(false)}
        />
      )}
    </section>
  );
}

function readSettings(templateName, templateStyle, projectId, isNewProject) {
  const resolvedTemplate =
    templateName || TEMPLATE_NAME_BY_STYLE[templateStyle] || undefined;

  if (isNewProject) {
    return {
      settings: getTemplateDefaults(resolvedTemplate),
      error: "",
    };
  }

  try {
    const saved = window.localStorage.getItem(getStorageKey(projectId));
    if (!saved) {
      return {
        settings: getTemplateDefaults(resolvedTemplate),
        error: "",
      };
    }

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Saved customization data is invalid.");
    }

    return {
      settings: getSavedSettings(parsed, resolvedTemplate),
      error: "",
    };
  } catch (error) {
    return {
      settings: getTemplateDefaults(resolvedTemplate),
      error: `Could not load saved customizations: ${error.message}`,
    };
  }
}

// Editor to customize portfolio
function Editor() {
  const [searchParams] = useSearchParams(); 
  const location = useLocation();
  const {
    template: selectedTemplate,
    templateStyle: selectedTemplateStyle,
    projectId,
    isNewProject,
  } =
    location.state || {};
  const requestedStyle =
    searchParams.get("template") || selectedTemplateStyle;
  const [initialState] = useState(() =>
    readSettings(selectedTemplate, requestedStyle, projectId, isNewProject),
  );
  const [settings, setSettings] = useState(initialState.settings);
  const [storageError, setStorageError] = useState(initialState.error);

  function saveSettings(nextSettings) {
    setSettings(nextSettings);
    try {
      window.localStorage.setItem(
        getStorageKey(projectId),
        JSON.stringify(nextSettings),
      );
      setStorageError("");
    } catch (error) {
      setStorageError(`Could not save customizations: ${error.message}`);
    }
  }

  function updateSetting(event) {
    const { name, value } = event.target;
    saveSettings({ ...settings, [name]: value });
  }

  function resetSettings() {
    saveSettings(getTemplateDefaults(selectedTemplate || settings.template));
  }

  // Determine which template is currently selected for conditional rendering
  const isMinimalStudio = settings.template === "Minimal Studio";
  const isCreativeZine = settings.template === "Creative Zine";
  const previewStyle = getTemplateStyle(settings.template);
  const templateEyebrow = {
    minimal: "DESIGNER & DEVELOPER",
    zine: "CREATIVE PORTFOLIO / 2026",
    clean: "SELECTED WORK / 2026",
    visual: "VISUAL STORIES / 2026",
    bold: "INDEPENDENT CREATIVE",
    grid: "DESIGN & DIRECTION",
  }[previewStyle];

  function updateProject(index, field, value) {
    const projects = settings.projects.map((project, projectIndex) =>
      projectIndex === index ? { ...project, [field]: value } : project,
    );
    saveSettings({ ...settings, projects });
  }

  if (isMinimalStudio) {
    return (
      <section className="editor-page minimal-studio-editor-page">
        <MinimalStudioEditor
          settings={settings}
          updateSetting={updateSetting}
          updateProject={updateProject}
          resetSettings={resetSettings}
          storageError={storageError}
        />
      </section>
    );
  }

  if (isCreativeZine) {
    return (
      <section className="editor-page creative-zine-editor-page">
        <CreativeZineEditor
          settings={settings}
          updateSetting={updateSetting}
          updateProject={updateProject}
          resetSettings={resetSettings}
          storageError={storageError}
        />
      </section>
    );
  }

  if (
    ["Clean Portfolio", "Visual Story", "Bold Type", "Soft Grid"].includes(
      settings.template,
    )
  ) {
    return (
      <ShowcaseTemplateEditor
        variant={previewStyle}
        settings={settings}
        updateSetting={updateSetting}
        updateProject={updateProject}
        resetSettings={resetSettings}
        storageError={storageError}
      />
    );
  }

  return (
    <section className="editor-page">
      <div className="editor" aria-labelledby="editor-title">
        <div className="editor-topbar">
          <Link className="editor-logo" to="/homepage">
            PortfolioBuilder<span>.</span>
          </Link>
          <div className="editor-actions">
            <Link className="home-link" to="/homepage">
              Back to Home
            </Link>
            <Link className="projects-link" to="/your-projects">
              Your Projects
            </Link>
          </div>
        </div>
        <header className="editor-heading">
          <p className="editor-eyebrow">
            {selectedTemplate ? `${selectedTemplate} template` : "Make it yours"}
          </p>
          <h1 id="editor-title">Personalize your portfolio</h1>
          <p>Update your details and style. Your choices are saved on this device.</p>
        </header>

        <div className="editor-layout">
          <form
            className="customization-panel"
            onSubmit={(event) => event.preventDefault()}
          >
            <h2>Your details</h2>
            <label className="customization-field">
              Display name
              <input
                name="name"
                type="text"
                value={settings.name}
                onChange={updateSetting}
                maxLength={60}
              />
            </label>
            <label className="customization-field">
              Introduction
              <textarea
                name="headline"
                value={settings.headline}
                onChange={updateSetting}
                rows={3}
                maxLength={180}
              />
            </label>

            <h2 className="appearance-title">Appearance</h2>
            <label className="customization-field color-field">
              Accent color
              <input
                name="accent"
                type="color"
                value={settings.accent}
                onChange={updateSetting}
              />
            </label>
            <label className="customization-field color-field">
              Background color
              <input
                name="background"
                type="color"
                value={settings.background}
                onChange={updateSetting}
              />
            </label>
            <label className="customization-field color-field">
              Font color
              <input
                name="fontColor"
                type="color"
                value={settings.fontColor}
                onChange={updateSetting}
              />
            </label>
            <label className="customization-field">
              Font style
              <select
                name="font"
                value={settings.font}
                onChange={updateSetting}
              >
                {FONT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="template-cta">
              <h2>{settings.template} selected</h2>
              <p>Customize your portfolio, then preview your finished project.</p>
            </div>

            <button
              className="reset-customization"
              type="button"
              onClick={resetSettings}
            >
              Reset to defaults
            </button>
            {storageError && (
              <p className="storage-error" role="alert">
                {storageError}
              </p>
            )}
          </form>

          <section
            className={`portfolio-preview preview-style-${previewStyle} ${
              isMinimalStudio ? "minimal-studio-preview" : ""
            }`}
            aria-label="Live portfolio preview"
            style={{
              "--preview-accent": settings.accent,
              "--preview-background": settings.background,
              "--preview-text": settings.fontColor,
              "--preview-font": settings.font,
              "--palette-1": settings.palette?.[0],
              "--palette-2": settings.palette?.[1],
              "--palette-3": settings.palette?.[2],
              "--palette-4": settings.palette?.[3],
            }}
          >
            <div className="preview-topline">
              <span className="preview-mark" aria-hidden="true">
                {settings.name.trim().charAt(0).toUpperCase() || "A"}
              </span>
              <span>
                {isMinimalStudio ? "SELECTED WORK / 2026" : templateEyebrow}
              </span>
            </div>
            <div className="preview-content">
              <p className="preview-label">{templateEyebrow}</p>
              <h2>{settings.name || "Your name"}</h2>
              <p className="preview-headline">
                {settings.headline ||
                  "Add a short introduction about yourself."}
              </p>
              {isMinimalStudio && (
                <div className="minimal-project-grid" aria-label="Selected projects">
                  <div
                    className="minimal-project minimal-project-one"
                    style={{ backgroundColor: settings.palette?.[1] || settings.accent }}
                  >
                    01 / Brand system
                  </div>
                  <div
                    className="minimal-project minimal-project-two"
                    style={{ backgroundColor: settings.palette?.[2] || settings.background }}
                  >
                    02 / Digital product
                  </div>
                </div>
              )}
              <button className="preview-contact" type="button">
                {isMinimalStudio ? "View selected work" : "Get in touch"}
              </button>
            </div>
            {!isMinimalStudio && (
              <div className="preview-projects" aria-hidden="true">
                <span
                  className="preview-project preview-project-one"
                  style={{ backgroundColor: settings.palette?.[0] || settings.accent }}
                />
                <span
                  className="preview-project preview-project-two"
                  style={{ backgroundColor: settings.palette?.[1] || settings.background }}
                />
                <span
                  className="preview-project preview-project-three"
                  style={{ backgroundColor: settings.palette?.[2] || settings.accent }}
                />
              </div>
            )}
            <p className="preview-caption">Live preview</p>
          </section>
        </div>
      </div>
    </section>
  );
}

export default Editor;