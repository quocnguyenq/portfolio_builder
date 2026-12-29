import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project" };
  return {
    title: `${project.title} — Quang Tan An`,
    description: project.overview,
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <article className="case-page">
      <p className="small soft">
        ({project.number}) {project.client} · {project.year}
      </p>
      <h1 className="serif">{project.title}</h1>
      <p className="small">({project.category})</p>
      <div className="case-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.title} />
      </div>
      <p>{project.overview}</p>
      <p className="soft" style={{ marginTop: "1rem" }}>
        {project.scope.join(" · ")}
      </p>
      <div className="gallery">
        {project.gallery.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" />
        ))}
      </div>
      <p style={{ marginTop: "2rem" }}>
        <Link href="/#works">← Back to selected projects</Link>
      </p>
      <div className="more-projects">
        <p className="small soft">More projects</p>
        {projects
          .filter((item) => item.slug !== project.slug)
          .map((item) => (
            <p key={item.slug}>
              <Link href={`/work/${item.slug}`}>
                ({item.number}) {item.title}
              </Link>
            </p>
          ))}
      </div>
    </article>
  );
}
