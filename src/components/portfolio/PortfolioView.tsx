import { getTheme } from "@/lib/themes";
import type { Portfolio } from "@/lib/types";

export function PortfolioView({ portfolio }: { portfolio: Portfolio }) {
  const theme = getTheme(portfolio.themeId, portfolio.customTheme);
  const { profile, projects } = portfolio;

  return (
    <article
      className="pf"
      data-layout={theme.layout}
      data-display={theme.display}
      data-density={theme.density}
      style={{
        ["--pf-paper" as string]: theme.paper,
        ["--pf-ink" as string]: theme.ink,
        ["--pf-muted" as string]: theme.muted,
        ["--pf-accent" as string]: theme.accent,
        ["--pf-line" as string]: theme.line,
        ["--pf-radius" as string]: `${theme.radius}px`,
      }}
    >
      <header className="pf-top">
        <div>
          <h1>{profile.name || "Chưa đặt tên"}</h1>
          <p className="pf-role">
            {[profile.role, profile.location].filter(Boolean).join(" · ") || "Vai trò"}
          </p>
        </div>
        {profile.email ? <a href={`mailto:${profile.email}`}>{profile.email}</a> : null}
      </header>

      {profile.bio ? <p className="pf-bio">{profile.bio}</p> : null}

      <section className="pf-projects">
        {projects.length === 0 ? (
          <p className="pf-meta">Chưa có dự án.</p>
        ) : (
          projects.map((project) => (
            <article className="pf-project" key={project.id}>
              {theme.layout === "index" ? (
                <p className="pf-meta">{project.year || "—"}</p>
              ) : null}
              <div>
                {project.cover ? (
                  // User uploads are served from our own media route or Blob.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pf-cover" src={project.cover} alt={project.title} />
                ) : (
                  <div className="pf-cover" aria-hidden="true" />
                )}
                <h2>{project.title || "Dự án chưa đặt tên"}</h2>
                <p className="pf-meta">
                  {[project.role, theme.layout === "index" ? "" : project.year]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {project.summary ? <p>{project.summary}</p> : null}
                {project.process ? <p className="pf-process">{project.process}</p> : null}
              </div>
            </article>
          ))
        )}
      </section>

      <footer className="pf-contact">
        {profile.website ? (
          <p>
            <a href={profile.website}>{profile.website.replace(/^https?:\/\//, "")}</a>
          </p>
        ) : null}
        {profile.links.map((link) => (
          <p key={link.url}>
            <a href={link.url}>{link.label || link.url}</a>
          </p>
        ))}
      </footer>
    </article>
  );
}
