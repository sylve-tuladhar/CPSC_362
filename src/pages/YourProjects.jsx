
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  getCurrentUser,
  getProjectsForUser,
  logout,
  updateProjectName,
  deleteProject,
  createProject,
} from "../auth";

import "./YourProjects.css";
import "./ProjectInteractions.css";

const templateIds = {
  "Minimal Studio": 1,
  "Creative Zine": 2,
  "Clean Portfolio": 3,
  "Visual Story": 4,
  "Bold Type": 5,
  "Soft Grid": 6,
};

const templateColors = {
  "Minimal Studio": "#eae8e3",
  "Creative Zine": "#f6dcd4",
  "Clean Portfolio": "#e6eae4",
  "Visual Story": "#f7ded5",
  "Bold Type": "#ede4dd",
  "Soft Grid": "#e2e5ff",
};

function YourProjects() {
  const navigate = useNavigate();
  const username = getCurrentUser();

  const [projects, setProjects] = useState(() =>
    getProjectsForUser(username)
  );

  const [accountMenuOpen, setAccountMenuOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [editingProjectId, setEditingProjectId] =
    useState(null);

  const [draftName, setDraftName] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [notification, setNotification] = useState("");

  function refreshProjects() {
    setProjects(getProjectsForUser(username));
  }

  function handleLogout() {
    logout();
    navigate("/homepage");
  }

  function startRename(project) {
    setEditingProjectId(project.id);
    setDraftName(project.name || project.template);
  }

  function cancelRename() {
    setEditingProjectId(null);
    setDraftName("");
  }

  function handleRename(project) {
    const name = draftName.trim();

    if (!name) return;

    try {
      updateProjectName(project.id, username, name);
      refreshProjects();
      cancelRename();
      setNotification("Project renamed successfully.");
    } catch {
      setNotification("Unable to rename this project.");
    }
  }

  function handleDuplicate(project) {
    let copy = null;

    try {
      const originalSettings = localStorage.getItem(
        `portfolio-customization-project-${project.id}`
      );

      copy = createProject(username, {
        id: templateIds[project.template] || 1,
        name: project.template,
      });

      updateProjectName(
        copy.id,
        username,
        `${project.name || project.template} (Copy)`.slice(0, 50)
      );

      if (originalSettings) {
        localStorage.setItem(
          `portfolio-customization-project-${copy.id}`,
          originalSettings
        );
      }

      refreshProjects();
      setNotification("Project duplicated successfully.");
    } catch {
      if (copy) {
        try {
          deleteProject(copy.id, username);
          localStorage.removeItem(
            `portfolio-customization-project-${copy.id}`
          );
        } catch {
          // Storage may be unavailable.
        }
      }

      refreshProjects();
      setNotification("Unable to duplicate this project.");
    }
  }

  function handleDelete() {
    if (!pendingDelete) return;

    try {
      deleteProject(pendingDelete.id, username);

      localStorage.removeItem(
        `portfolio-customization-project-${pendingDelete.id}`
      );

      refreshProjects();
      setNotification("Project deleted successfully.");
    } catch {
      refreshProjects();
      setNotification("Unable to complete the deletion.");
    } finally {
      setPendingDelete(null);
    }
  }

  function getEditorState(project) {
    return {
      template: project.template,
      projectId: project.id,
      isNewProject: false,
    };
  }

  const visibleProjects = projects
    .filter((project) => {
      const text = [
        project.name || project.template,
        project.template,
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(
        searchQuery.trim().toLowerCase()
      );
    })
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt) -
          new Date(b.createdAt)
        );
      }

      if (sortBy === "name") {
        return (
          a.name || a.template
        ).localeCompare(b.name || b.template);
      }

      return (
        new Date(b.createdAt) -
        new Date(a.createdAt)
      );
    });

  return (
    <div className="projects-page">
      <header className="navbar">
        <Link className="logo" to="/homepage">
          PortfolioBuilder<span>.</span>
        </Link>

        <nav className="nav-links">
          <Link to="/homepage">Return Home</Link>

          <Link to="/template-gallery">
            Templates
          </Link>

          <div className="account-menu">
            <button
              type="button"
              className="welcome-user"
              aria-expanded={accountMenuOpen}
              onClick={() =>
                setAccountMenuOpen(!accountMenuOpen)
              }
            >
              Hi, {username} ▾
            </button>

            {accountMenuOpen && (
              <div className="account-dropdown">
                <button
                  type="button"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      <main className="projects-hero">
        <div className="projects-hero-content">
          <p className="eyebrow">
            YOUR CREATIVE WORKSPACE
          </p>

          <h1>Your Projects.</h1>

          <p className="projects-intro">
            Continue creating, editing, and organizing
            your personal portfolios.
          </p>

          <div className="projects-management">
            <div className="projects-management-heading">
              <div>
                <h2>My portfolios</h2>

                <p>
                  {projects.length}{" "}
                  {projects.length === 1
                    ? "saved project"
                    : "saved projects"}
                </p>
              </div>

              <Link
                className="projects-create-button"
                to="/template-gallery"
              >
                + New project
              </Link>
            </div>

            {projects.length > 0 && (
              <div className="projects-filter-bar">
                <div className="projects-search">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16 16 5 5" />
                  </svg>

                  <input
                    type="search"
                    placeholder="Search your projects..."
                    aria-label="Search your projects"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                  />
                </div>

                <select
                  aria-label="Sort projects"
                  className="projects-sort"
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value)
                  }
                >
                  <option value="newest">
                    Newest first
                  </option>

                  <option value="oldest">
                    Oldest first
                  </option>

                  <option value="name">
                    Name A–Z
                  </option>
                </select>
              </div>
            )}

            {notification && (
              <div
                className="projects-notification"
                role="status"
              >
                <span>{notification}</span>

                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setNotification("")}
                >
                  ×
                </button>
              </div>
            )}

            {visibleProjects.length > 0 ? (
              <div className="projects-grid">
                {visibleProjects.map((project) => (
                  <article
                    className="project-card"
                    key={project.id}
                  >
                    <Link
                      className="project-thumbnail"
                      to="/editor"
                      state={getEditorState(project)}
                      style={{
                        backgroundColor:
                          templateColors[project.template] ||
                          "#eae8e3",
                      }}
                      aria-label={`Open ${
                        project.name || project.template
                      }`}
                    >
                      <div className="project-mini-website">
                        <div className="project-mini-nav">
                          <strong>PORTFOLIO.</strong>
                          <span>MENU</span>
                        </div>

                        <div className="project-mini-content">
                          <small>SELECTED WORK</small>

                          <h3>
                            {project.name || project.template}
                          </h3>

                          <div className="project-mini-blocks">
                            <span />
                            <span />
                            <span />
                          </div>
                        </div>
                      </div>

                      <span className="project-thumbnail-hover">
                        Open project ↗
                      </span>
                    </Link>

                    <div className="project-card-details">
                      <span className="project-template-label">
                        {project.template}
                      </span>

                      {editingProjectId === project.id ? (
                        <form
                          className="project-rename-form"
                          onSubmit={(event) => {
                            event.preventDefault();
                            handleRename(project);
                          }}
                        >
                          <input
                            autoFocus
                            aria-label="Project name"
                            value={draftName}
                            maxLength={50}
                            onChange={(event) =>
                              setDraftName(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                cancelRename();
                              }
                            }}
                          />

                          <div className="project-rename-actions">
                            <button
                              type="submit"
                              disabled={!draftName.trim()}
                            >
                              Save
                            </button>

                            <button
                              type="button"
                              onClick={cancelRename}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <h3>
                          {project.name || project.template}
                        </h3>
                      )}

                      <p className="project-created-date">
                        Created{" "}
                        {new Date(
                          project.createdAt
                        ).toLocaleDateString()}
                      </p>

                      <Link
                        className="project-continue-button"
                        to="/editor"
                        state={getEditorState(project)}
                      >
                        Continue editing ↗
                      </Link>

                      <div className="project-card-actions">
                        <button
                          type="button"
                          onClick={() => startRename(project)}
                        >
                          Rename
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDuplicate(project)
                          }
                        >
                          Duplicate
                        </button>

                        <button
                          type="button"
                          className="project-delete-action"
                          onClick={() =>
                            setPendingDelete(project)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="projects-empty-state">
                <span
                  className="projects-empty-symbol"
                  aria-hidden="true"
                >
                  {projects.length === 0 ? "+" : "⌕"}
                </span>

                <h2>
                  {projects.length === 0
                    ? "Your next project starts here."
                    : "No matching projects."}
                </h2>

                <p>
                  {projects.length === 0
                    ? "Choose a template and start building your personal portfolio."
                    : "Try searching for a different project name."}
                </p>

                {projects.length === 0 ? (
                  <Link
                    className="projects-create-button"
                    to="/template-gallery"
                  >
                    Browse templates ↗
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="projects-create-button"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="projects-footer">
        <Link className="logo" to="/homepage">
          PortfolioBuilder<span>.</span>
        </Link>

        <p>© 2026 PortfolioBuilder</p>
      </footer>

      {pendingDelete && (
        <dialog
          className="projects-delete-dialog"
          ref={(element) => {
            if (element && !element.open) {
              element.showModal();
            }
          }}
          aria-labelledby="delete-project-title"
          onCancel={(event) => {
            event.preventDefault();
            setPendingDelete(null);
          }}
        >
          <div className="projects-delete-content">
            <span className="projects-delete-icon">
              !
            </span>

            <h2 id="delete-project-title">
              Delete this project?
            </h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>
                {pendingDelete.name ||
                  pendingDelete.template}
              </strong>
              ? This will permanently remove the project
              and its saved customizations.
            </p>

            <div className="projects-delete-buttons">
              <button
                type="button"
                autoFocus
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete"
                onClick={handleDelete}
              >
                Delete project
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default YourProjects;
