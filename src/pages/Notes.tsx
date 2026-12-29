import { NotesHeader } from '../components/NotesHeader';
import { PageHeader } from '../components/PageHeader';
import { noteAfter, noteForSlug, notesInArea } from '../content/notes';
import { areaPath, identityAreas, osintAreas, type RoadmapArea } from '../content/notes-roadmap';
import { Link, NavLink } from '../router';
import { NotFound } from './NotFound';

function cardCount(area: RoadmapArea): number {
  return notesInArea(area).reduce((total, note) => total + note.cards.length, 0);
}

/** The one link from a note or an area to its flashcards. */
function StudyLink({ deck, count }: { deck: string; count: number }) {
  if (count === 0) return null;
  return (
    <p className="notes__study">
      <Link to={`/notes/flashcards#${deck}`} className="arrow-link">
        Study {count} flashcards <span aria-hidden="true">→</span>
      </Link>
    </p>
  );
}

/** /notes: one tile per identity area. */
export function NotesIndex() {
  return (
    <div className="container page">
      <NotesHeader title="Notes" current="identity" />
      <ul className="tiles">
        {identityAreas.map((area) => (
          <li key={area.id} className="tile">
            <h2>
              <Link to={areaPath(area)} className="tile__link">
                {area.name}
              </Link>
            </h2>
            <p>{area.description}</p>
            <p className="tile__meta">
              {notesInArea(area).length} notes, {cardCount(area)} flashcards
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** An area's topics. One without a note yet is shown as planned. */
function TopicList({ area }: { area: RoadmapArea }) {
  return (
    <ul className="topic-list">
      {area.topics.map((topic) => {
        const note = noteForSlug(topic.slug);
        return (
          <li key={topic.slug} className={note ? 'topic-list__note' : undefined}>
            {note ? (
              <>
                <Link to={`/notes/${topic.slug}`} className="topic-list__link">
                  {topic.title}
                </Link>
                <p>{note.summary}</p>
                <span className="topic-list__arrow" aria-hidden="true">
                  →
                </span>
              </>
            ) : (
              <span className="topic-list__planned">
                {topic.title} <span className="topic-list__status">Planned</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** /notes/<area id>: the notes in one identity area. */
export function NotesArea({ area }: { area: RoadmapArea }) {
  const next = identityAreas[identityAreas.indexOf(area) + 1];
  return (
    <div className="container page">
      <div className="notes-area__intro">
        <NotesHeader
          title={area.name}
          current="identity"
          lede={area.description}
          parent={{ label: 'Notes', to: '/notes' }}
        />
        <StudyLink deck={area.id} count={cardCount(area)} />
      </div>
      <TopicList area={area} />
      {next ? (
        <p className="notes-area__next">
          <Link to={areaPath(next)} className="arrow-link">
            Next: {next.name} <span aria-hidden="true">→</span>
          </Link>
        </p>
      ) : null}
    </div>
  );
}

/** /notes/osint: every OSINT area on one page, the first one full width. */
export function NotesOsint() {
  return (
    <div className="container page">
      <NotesHeader
        title="OSINT"
        current="osint"
        lede="Open-source intelligence: what public information can tell us, and how to stay safe."
      />
      <div className="tiles tiles--osint">
        {osintAreas.map((area) => (
          <section key={area.id} className="tile" aria-labelledby={area.id}>
            <h2 id={area.id} tabIndex={-1}>
              {area.name}
            </h2>
            <p>{area.description}</p>
            {area.topics.length > 0 ? <TopicList area={area} /> : <p className="tile__meta">Nothing here yet</p>}
          </section>
        ))}
      </div>
    </div>
  );
}

/** The other notes in the same area: on the left on wide screens, a menu below the note on small ones. */
function NotesSidebar({ area }: { area: RoadmapArea }) {
  const list = (
    <nav aria-label={area.name} className="notes-nav">
      <ul>
        {notesInArea(area).map((note) => (
          <li key={note.slug}>
            <NavLink to={`/notes/${note.slug}`}>{note.title}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <aside className="notes__sidebar">
      <details className="notes__menu">
        <summary>More in {area.name}</summary>
        {list}
      </details>
      <div className="notes__menu-wide">{list}</div>
    </aside>
  );
}

export function NotePage({ slug }: { slug: string }) {
  const note = noteForSlug(slug);
  if (!note) return <NotFound />;
  const next = noteAfter(note);

  return (
    <div className="container page">
      <div className="notes">
        <div className="notes__main">
          <p className="notes__breadcrumb">
            <Link to="/notes">Notes</Link>
            {note.area ? (
              <>
                {' '}
                <span aria-hidden="true">/</span> <Link to={areaPath(note.area)}>{note.area.name}</Link>
              </>
            ) : null}
          </p>
          <PageHeader title={note.title} lede={note.summary} />
          <StudyLink deck={slug} count={note.cards.length} />
          {/* The site's own Markdown files (src/content/notes), converted to HTML in notes.ts. */}
          <article className="prose" dangerouslySetInnerHTML={{ __html: note.html }} />
          <div className="notes__end">
            {next ? (
              <Link to={`/notes/${next.slug}`} className="arrow-link">
                Next: {next.title} <span aria-hidden="true">→</span>
              </Link>
            ) : null}
            <button type="button" className="text-button" onClick={backToTop}>
              Back to top <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
        {note.area ? <NotesSidebar area={note.area} /> : null}
      </div>
    </div>
  );
}

/** Scrolls up and moves focus to the note's title, as the router does after navigation. */
function backToTop() {
  window.scrollTo(0, 0);
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
}
