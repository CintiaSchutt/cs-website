import { NotesHeader } from '../components/NotesHeader';
import { caseStudyForSlug } from '../content/case-studies';
import { Link } from '../router';
import { NotFound } from './NotFound';

/** A project write-up at /projects/<slug>. */
export function CaseStudyPage({ slug }: { slug: string }) {
  const study = caseStudyForSlug(slug);
  if (!study) return <NotFound />;

  return (
    <div className="container page">
      <NotesHeader title={study.title} lede={study.summary} parent={{ label: 'Projects', to: '/projects' }} />
      <div className="case-study">
        {/* The site's own Markdown file (src/content/case-studies), converted to HTML in case-studies.ts. */}
        <article className="prose" dangerouslySetInnerHTML={{ __html: study.html }} />
      </div>
      <p className="case-study__back">
        <Link to="/projects">← All projects</Link>
      </p>
    </div>
  );
}
