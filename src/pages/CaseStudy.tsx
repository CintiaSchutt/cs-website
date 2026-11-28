import { PageHeader } from '../components/PageHeader';
import { caseStudyForSlug } from '../content/case-studies';
import { Link } from '../router';
import { NotFound } from './NotFound';

/** A project write-up at /projects/<slug>. */
export function CaseStudyPage({ slug }: { slug: string }) {
  const study = caseStudyForSlug(slug);
  if (!study) return <NotFound />;

  return (
    <div className="container page">
      <p className="notes__breadcrumb">
        <Link to="/projects">Projects</Link> <span aria-hidden="true">/</span> Case study
      </p>
      <PageHeader title={study.title} lede={study.summary} />
      {/* The site's own Markdown file (src/content/case-studies), converted to HTML in case-studies.ts. */}
      <article className="prose case-study" dangerouslySetInnerHTML={{ __html: study.html }} />
      <p className="case-study__back">
        <Link to="/projects">← All projects</Link>
      </p>
    </div>
  );
}
