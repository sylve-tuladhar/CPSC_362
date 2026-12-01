
import "./HomePage.css";
import { Link, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../auth";
import { useState, useRef } from "react";
import TemplateGallery from "./TemplateGallery";

const features = [
  {
    number: "01",
    title: "Choose a template",
    description:
      "Start with a pre-made layout with refined typography and balanced spacing built in from the start.",
  },
  {
    number: "02",
    title: "Make it yours",
    description:
      "Customize your portfolio colors, content, projects, and skills without having to write a single line of code.",
  },
  {
    number: "03",
    title: "Share your work",
    description:
      "Preview your portfolio and publish it when you are ready.",
  },
];

const homeTemplates = [
  {
    name: "Minimal Studio",
    category: "Minimal",
    style: "template-minimal",
    description: "A clean portfolio with elegant typography.",
  },
  {
    name: "Creative Zine",
    category: "Artistic",
    style: "template-bold",
    description: "A bold editorial layout for creative minds.",
  },
  {
    name: "Clean Portfolio",
    category: "Professional",
    style: "template-clean",
    description: "A polished portfolio for internships and jobs.",
  },
];

function HomePage() {
  const [username, setUsername] = useState(getCurrentUser);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(null);

  const previousFocusRef = useRef(null);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setUsername(null);
    setAccountMenuOpen(false);
    navigate("/homepage");
  }

  function openPreview(index) {
    previousFocusRef.current = document.activeElement;
    setPreviewIndex(index);
  }

  function closePreview() {
    setPreviewIndex(null);

    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }

  return (
    <div className="homepage">
      <header className="navbar">
        <a className="logo" href="/homepage">
          PortfolioBuilder<span>.</span>
        </a>

        <nav aria-label="Main navigation">
          <a href="#templates">Templates</a>
          <a href="#features">How it works</a>

          <Link
            className="nav-button"
            to="/template-gallery"
          >
            Start building
          </Link>

          {username ? (
            <div className="account-menu">
              <button
                className="user-link"
                type="button"
                aria-expanded={accountMenuOpen}
                onClick={() =>
                  setAccountMenuOpen((isOpen) => !isOpen)
                }
              >
                Hi, {username}
              </button>

              {accountMenuOpen && (
                <div className="account-dropdown">
                  <Link
                    to="/your-projects"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    Your Projects
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="login-link" to="/login">
              Log in
            </Link>
          )}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">
              Your work deserves a home
            </p>

            <h1>
              Build a portfolio that feels like <em>you.</em>
            </h1>

            <p className="hero-description">
              Choose a template, customize every detail,
              and create a professional portfolio without
              writing any code.
            </p>

            <div className="hero-actions">
              <Link
                className="primary-button"
                to="/template-gallery"
              >
                Browse templates
              </Link>

              <a
                className="secondary-link"
                href="#features"
              >
                See how it works
              </a>
            </div>
          </div>

          <div
            className="portfolio-preview"
            aria-label="Portfolio preview"
          >
            <div className="browser-bar">
              <span />
              <span />
              <span />
              <div>portfoliobuilder.com</div>
            </div>

            <div className="preview-content">
              <div className="preview-navigation">
                <strong>BRANDING</strong>
                <span>
                  Work&nbsp;&nbsp; About&nbsp;&nbsp; Contact
                </span>
              </div>

              <p>PRODUCT DESIGNER</p>

              <h2>
                I create thoughtful digital experiences.
              </h2>

              <div className="preview-projects">
                <div className="preview-project project-one">
                  Project One
                </div>

                <div className="preview-project project-two">
                  Project Two
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="templates" id="templates">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                Pick your starting point
              </p>

              <h2>
                Templates for every kind of creator.
              </h2>
            </div>

            <Link
              className="outline-button"
              to="/template-gallery"
            >
              View all templates
            </Link>
          </div>

          <div className="template-grid">
            {homeTemplates.map((template, index) => (
              <article
                className="template-card clickable-template"
                key={template.name}
                role="button"
                tabIndex={0}
                aria-label={`Preview ${template.name}`}
                aria-haspopup="dialog"
                onClick={() => openPreview(index)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    openPreview(index);
                  }
                }}
              >
                <div
                  className={`template-image ${template.style}`}
                  aria-label={`${template.name} template preview`}
                >
                  <div className="template-preview-mini">
                    <div className="template-preview-nav">
                      <span>PortfolioBuilder.</span>
                      <span>MENU</span>
                    </div>

                    <div className="template-preview-content">
                      <p>SELECTED WORK / 2026</p>
                      <h3>{template.name}</h3>
                      <span>
                        Creative work &amp; selected projects
                      </span>
                    </div>

                    <div className="template-preview-projects">
                      <div />
                      <div />
                    </div>
                  </div>

                  <span className="template-category-label">
                    {template.category}
                  </span>
                </div>

                <h3>{template.name}</h3>
                <p>{template.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="features" id="features">
          <div className="features-intro">
            <p className="eyebrow">How it works</p>

            <h2>
              From a blank page to a polished portfolio.
            </h2>
          </div>

          <div className="feature-list">
            {features.map((feature) => (
              <article
                className="feature"
                key={feature.number}
              >
                <span>{feature.number}</span>

                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="homepage-conclusion">
        <h2>Ready to build your portfolio?</h2>

        <div className="conclusion-actions">
          <Link
            className="primary-button"
            to="/template-gallery"
          >
            View Templates
          </Link>

          <Link
            className="outline-button"
            to="/your-projects"
          >
            Your Projects
          </Link>
        </div>
      </div>

      <footer>
        <a className="logo" href="/homepage">
          PortfolioBuilder<span>.</span>
        </a>

        <p>Build something worth sharing.</p>
        <p>© 2026 PortfolioBuilder</p>
      </footer>

      {previewIndex !== null && (
        <TemplateGallery
          previewOnly
          initialPreviewIndex={previewIndex}
          onPreviewClose={closePreview}
        />
      )}
    </div>
  );
}

export default HomePage;
