import type { ReactNode } from 'react';
import { Link } from '../router';

const tabs = [
  { id: 'identity', label: 'Identity', to: '/notes' },
  { id: 'osint', label: 'OSINT', to: '/notes/osint' },
  { id: 'flashcards', label: 'Flashcards', to: '/notes/flashcards' },
] as const;

interface Props {
  title: string;
  /** Set on the three main pages only, which show the section switch. */
  current?: (typeof tabs)[number]['id'];
  lede?: ReactNode;
  /** The page one level up, shown as a link above the title. */
  parent?: { label: string; to: string };
}

/**
 * Says where you are. The title sits at the same height on every Notes page.
 * Main pages show the section switch; pages inside a section show a link back.
 * Case studies use it too.
 */
export function NotesHeader({ title, current, lede, parent }: Props) {
  return (
    <header className="notes-header">
      {parent ? (
        <p className="notes__breadcrumb">
          <Link to={parent.to}>
            <span aria-hidden="true">←</span> {parent.label}
          </Link>
        </p>
      ) : null}
      <div className="notes-header__row">
        <h1 tabIndex={-1}>{title}</h1>
        {current ? (
          <nav aria-label="Notes sections" className="notes-tabs">
            {tabs.map((tab) => (
              <Link key={tab.id} to={tab.to} aria-current={tab.id === current ? 'true' : undefined}>
                {tab.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}
