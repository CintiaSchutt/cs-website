import type { ReactNode } from 'react';
import { NotesHeader } from '../components/NotesHeader';
import { noteAfter, noteForSlug, notesInArea } from '../content/notes';
import { areaPath, identityAreas, osintAreas, type RoadmapArea } from '../content/notes-roadmap';
import { Link, NavLink } from '../router';
import { NotFound } from './NotFound';

function cardCount(area: RoadmapArea): number {
  return notesInArea(area).reduce((total, note) => total + note.cards.length, 0);
}

interface NotesEndProps {
  next?: { label: string; to: string };
  deck: string;
  cardCount: number;
  children?: ReactNode;
}

/** The end of an area or a note: what to read next, and its flashcards. */
function NotesEnd({ next, deck, cardCount, children }: NotesEndProps) {
  return (
    <div className="notes__end">
      {next ? (
        <Link to={next.to} className="arrow-link">
          Next: {next.label} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      {cardCount > 0 ? (
        <Link to={`/notes/flashcards#${deck}`} className="arrow-link">
          Study {cardCount} flashcards <span aria-hidden="true">→</span>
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
      <NotesHeader
        title={area.name}
        lede={area.description}
        parent={{ label: 'Notes', to: '/notes' }}
      />
      <TopicList area={area} />
      <NotesEnd
        next={next && { label: next.name, to: areaPath(next) }}
        deck={area.id}
        cardCount={cardCount(area)}
      />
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
          {/* The site's own Markdown files (src/content/notes), converted to HTML in notes.ts. */}
          <article className="prose" dangerouslySetInnerHTML={{ __html: note.html }} />
          <NotesEnd
            next={next && { label: next.title, to: `/notes/${next.slug}` }}
            deck={slug}
            cardCount={note.cards.length}
          >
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
