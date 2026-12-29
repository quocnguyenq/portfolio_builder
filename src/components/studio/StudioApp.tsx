"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { THEMES } from "@/lib/themes";
import type { Portfolio, Project } from "@/lib/types";
import { createId } from "./ids";

type Tab = "hoso" | "duan" | "giaodien" | "chiase";

function blankProject(): Project {
  return {
    id: createId(),
    title: "",
    year: "",
    role: "",
    summary: "",
    images: [],
    process: "",
  };
}

export function StudioApp({ id, editKey }: { id: string; editKey: string }) {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [tab, setTab] = useState<Tab>("hoso");
  const [status, setStatus] = useState("Đang tải bản thảo…");
  const [error, setError] = useState(
    !id || !editKey ? "Thiếu link chỉnh sửa. Hãy bắt đầu từ trang chủ." : "",
  );

  useEffect(() => {
    if (!id || !editKey) return;
    fetch(`/api/portfolios/${id}?key=${encodeURIComponent(editKey)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Không mở được bản thảo.");
        return response.json();
      })
      .then((data: Portfolio) => {
        setPortfolio(data);
        setStatus("Đã tải");
      })
      .catch((err: Error) => setError(err.message));
  }, [id, editKey]);

  async function save(next: Portfolio, message = "Đã lưu") {
    setPortfolio(next);
    setStatus("Đang lưu…");
    const response = await fetch(`/api/portfolios/${next.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...next, editKey: next.editKey }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Không lưu được.");
      setStatus("Chưa lưu");
      return;
    }
    setError("");
    setPortfolio(data);
    setStatus(message);
  }

  async function upload(file: File) {
    if (!portfolio) return "";
    const form = new FormData();
    form.set("id", portfolio.id);
    form.set("key", portfolio.editKey);
    form.set("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Không tải được ảnh.");
    return data.url as string;
  }

  if (error && !portfolio) {
    return (
      <main className="section">
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!portfolio) {
    return (
      <main className="section">
        <p>{status}</p>
      </main>
    );
  }

  const publicUrl = `/p/${portfolio.slug}`;
  const editUrl = `/studio?id=${portfolio.id}&key=${portfolio.editKey}`;

  return (
    <div className="studio-shell">
      <header className="studio-bar">
        <Link className="brand" href="/">
          Bày
        </Link>
        <p className="muted">{status}</p>
        <button
          className="btn"
          type="button"
          onClick={() =>
            save(
              { ...portfolio, published: true },
              portfolio.visibility === "public"
                ? "Đã tạo portfolio và mở chia sẻ"
                : "Đã tạo portfolio, vẫn đang riêng tư",
            )
          }
        >
          Tạo Portfolio
        </button>
      </header>

      <div className="studio-grid">
        <form
          className="studio-form"
          onSubmit={(event) => {
            event.preventDefault();
            save(portfolio);
          }}
        >
          <div className="tabs" role="tablist">
            {(
              [
                ["hoso", "Hồ sơ"],
                ["duan", "Dự án"],
                ["giaodien", "Giao diện"],
                ["chiase", "Chia sẻ"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "hoso" ? (
            <>
              <Field label="Tên" value={portfolio.profile.name} onChange={(name) => setPortfolio({ ...portfolio, profile: { ...portfolio.profile, name } })} />
              <Field label="Vai trò" value={portfolio.profile.role} onChange={(role) => setPortfolio({ ...portfolio, profile: { ...portfolio.profile, role } })} />
              <Field label="Nơi ở" value={portfolio.profile.location} onChange={(location) => setPortfolio({ ...portfolio, profile: { ...portfolio.profile, location } })} />
              <Field label="Email" value={portfolio.profile.email} onChange={(email) => setPortfolio({ ...portfolio, profile: { ...portfolio.profile, email } })} />
              <Field label="Website" value={portfolio.profile.website} onChange={(website) => setPortfolio({ ...portfolio, profile: { ...portfolio.profile, website } })} />
              <div className="field">
                <label htmlFor="bio">Giới thiệu</label>
                <textarea
                  id="bio"
                  rows={5}
                  value={portfolio.profile.bio}
                  onChange={(event) =>
                    setPortfolio({
                      ...portfolio,
                      profile: { ...portfolio.profile, bio: event.target.value },
                    })
                  }
                />
              </div>
            </>
          ) : null}

          {tab === "duan" ? (
            <>
              {portfolio.projects.map((project, index) => (
                <div className="project-editor" key={project.id}>
                  <Field
                    label="Tên dự án"
                    value={project.title}
                    onChange={(title) => updateProject(portfolio, setPortfolio, index, { title })}
                  />
                  <Field
                    label="Vai trò"
                    value={project.role}
                    onChange={(role) => updateProject(portfolio, setPortfolio, index, { role })}
                  />
                  <Field
                    label="Năm"
                    value={project.year}
                    onChange={(year) => updateProject(portfolio, setPortfolio, index, { year })}
                  />
                  <div className="field">
                    <label>Tóm tắt</label>
                    <textarea
                      rows={3}
                      value={project.summary}
                      onChange={(event) =>
                        updateProject(portfolio, setPortfolio, index, { summary: event.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Quá trình</label>
                    <textarea
                      rows={3}
                      value={project.process}
                      onChange={(event) =>
                        updateProject(portfolio, setPortfolio, index, { process: event.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Ảnh bìa và ảnh quá trình</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        try {
                          const url = await upload(file);
                          const images = [...project.images, url];
                          updateProject(portfolio, setPortfolio, index, {
                            images,
                            cover: project.cover || url,
                          });
                        } catch (err) {
                          setError(err instanceof Error ? err.message : "Không tải được ảnh.");
                        }
                      }}
                    />
                    <div className="thumb-row">
                      {project.images.map((src) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} src={src} alt="" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              <button
                className="btn btn-quiet"
                type="button"
                onClick={() =>
                  setPortfolio({ ...portfolio, projects: [...portfolio.projects, blankProject()] })
                }
              >
                Thêm dự án
              </button>
            </>
          ) : null}

          {tab === "giaodien" ? (
            <>
              <div className="theme-strip">
                {THEMES.map((theme) => (
                  <button
                    className="theme-chip"
                    key={theme.id}
                    type="button"
                    onClick={() => save({ ...portfolio, themeId: theme.id }, `Đã chọn ${theme.name}`)}
                  >
                    <div
                      className="theme-swatch"
                      style={{ background: theme.paper, borderBottom: `8px solid ${theme.accent}` }}
                    />
                    <span>{theme.name}</span>
                  </button>
                ))}
              </div>
              <div className="field" style={{ marginTop: "1.2rem" }}>
                <label htmlFor="reference">Tải mẫu hoặc ảnh trang để dựng giao diện tương ứng</label>
                <input
                  id="reference"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    setStatus("Đang đọc mẫu…");
                    const form = new FormData();
                    form.set("id", portfolio.id);
                    form.set("key", portfolio.editKey);
                    form.set("file", file);
                    const response = await fetch("/api/analyze", { method: "POST", body: form });
                    const data = await response.json();
                    if (!response.ok) {
                      setError(data.error || "Không đọc được mẫu.");
                      setStatus("Chưa đổi giao diện");
                      return;
                    }
                    await save(
                      { ...portfolio, themeId: "custom", customTheme: data.theme },
                      data.source === "model"
                        ? "Đã dựng giao diện theo mẫu"
                        : "Đã lấy màu từ ảnh mẫu",
                    );
                  }}
                />
              </div>
            </>
          ) : null}

          {tab === "chiase" ? (
            <>
              <Field
                label="Đường dẫn"
                value={portfolio.slug}
                onChange={(slug) => setPortfolio({ ...portfolio, slug })}
              />
              <div className="field">
                <label>
                  <input
                    type="checkbox"
                    checked={portfolio.visibility === "public"}
                    onChange={(event) =>
                      setPortfolio({
                        ...portfolio,
                        visibility: event.target.checked ? "public" : "private",
                      })
                    }
                  />{" "}
                  Chia sẻ cho mọi người
                </label>
              </div>
              {portfolio.published ? (
                <div>
                  <p>Link chỉnh sửa, giữ riêng:</p>
                  <p>
                    <a href={editUrl}>{editUrl}</a>
                  </p>
                  {portfolio.visibility === "public" ? (
                    <>
                      <p>Link xem công khai:</p>
                      <p>
                        <a href={publicUrl}>{publicUrl}</a>
                      </p>
                    </>
                  ) : (
                    <p className="muted">Trang đang riêng tư. Bật chia sẻ rồi lưu để người khác mở được.</p>
                  )}
                </div>
              ) : (
                <p className="muted">Bấm Tạo Portfolio sau khi chọn quyền chia sẻ.</p>
              )}
            </>
          ) : null}

          {error ? <p className="error">{error}</p> : null}
          <p>
            <button className="btn btn-quiet" type="submit">
              Lưu bản thảo
            </button>
          </p>
        </form>

        <div className="studio-preview">
          <PortfolioView portfolio={portfolio} />
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = label;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function updateProject(
  portfolio: Portfolio,
  setPortfolio: (portfolio: Portfolio) => void,
  index: number,
  patch: Partial<Project>,
) {
  const projects = portfolio.projects.map((project, current) =>
    current === index ? { ...project, ...patch } : project,
  );
  setPortfolio({ ...portfolio, projects });
}
