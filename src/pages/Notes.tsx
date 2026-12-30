import type { ReactNode } from 'react';
import { NotesHeader } from '../components/NotesHeader';
import { noteAfter, noteForSlug, notesInArea } from '../content/notes';
import { areaPath, identityAreas, osintAreas, type RoadmapArea } from '../content/notes-roadmap';
import { Link, NavLink } from '../router';
import { NotFound } from './NotFound';

interface NotesEndProps {
  next?: { label: string; to: string };
  children?: ReactNode;
}

/** The end of an area or a note: what to read next. */
function NotesEnd({ next, children }: NotesEndProps) {
  return (
    <div className="notes__end">
      {next ? (
        <Link to={next.to} className="arrow-link">
          Next: {next.label} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      {children}
    </div>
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
            <p className="tile__meta">{notesInArea(area).length} notes</p>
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
      <NotesHeader
        title={area.name}
        lede={area.description}
        parent={{ label: 'Notes', to: '/notes' }}
      />
      <TopicList area={area} />
      {next ? <NotesEnd next={{ label: next.name, to: areaPath(next) }} /> : null}
    </div>
  );
}

/** At the top of the OSINT page and every OSINT guide, because a guide may be opened directly. */
function LinkWarning() {
  return (
    <p className="notes__warning">
      <strong>Be careful with links.</strong> These pages link to websites I don't run, and they can change. Check the
      address before you sign in or type anything personal. If a page asks for money, your SIN or bank details, or
      starts a download you didn't ask for, close it.
    </p>
  );
}

/** /notes/osint: every OSINT area on one page. */
export function NotesOsint() {
  return (
    <div className="container page">
      <NotesHeader
        title="OSINT"
        current="osint"
        lede="Open-source intelligence: what public information can tell us, and how to stay safe."
      />
      <LinkWarning />
      <div className="tiles tiles--osint">
        {osintAreas.map((area) => (
          <section key={area.id} className="tile" aria-labelledby={area.id}>
            <h2 id={area.id} tabIndex={-1}>
              {area.name}
            </h2>
            <p>{area.description}</p>
            <TopicList area={area} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** The other notes in the same area: on the right on wide screens, a menu below the note on small ones. */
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
      <div className="notes__menu-wide">
        <p className="notes__sidebar-title">{area.name}</p>
        {list}
      </div>
    </aside>
  );
}

export function NotePage({ slug }: { slug: string }) {
  const note = noteForSlug(slug);
  if (!note) return <NotFound />;
  const next = noteAfter(note);

  return (
    <div className="container page">
      <NotesHeader
        title={note.title}
        parent={note.area ? { label: note.area.name, to: areaPath(note.area) } : { label: 'Notes', to: '/notes' }}
      />
      <div className="notes">
        <div className="notes__main">
          {note.area?.section === 'osint' ? <LinkWarning /> : null}
          {/* The site's own Markdown files (src/content/notes), converted to HTML in notes.ts. */}
          <article className="prose" dangerouslySetInnerHTML={{ __html: note.html }} />
          <NotesEnd next={next && { label: next.title, to: `/notes/${next.slug}` }}>
            <button type="button" className="text-button" onClick={backToTop}>
              Back to top <span aria-hidden="true">↑</span>
            </button>
          </NotesEnd>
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
