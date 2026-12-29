import type { ReactNode } from 'react';
import { Link } from '../router';

const tabs = [
  { id: 'identity', label: 'Identity', to: '/notes' },
  { id: 'osint', label: 'OSINT', to: '/notes/osint' },
  { id: 'flashcards', label: 'Flashcards', to: '/notes/flashcards' },
] as const;

interface Props {
  title: string;
  current: (typeof tabs)[number]['id'];
  lede?: ReactNode;
  /** The page one level up, shown as a link above the title. */
  parent?: { label: string; to: string };
  /** A link beside the lede, such as "Study 9 flashcards". */
  action?: ReactNode;
}

/**
 * The same frame on every Notes page, so nothing jumps when you move between them:
 * back link, title and lede on the left, section switch and action on the right.
 */
export function NotesHeader({ title, current, lede, parent, action }: Props) {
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
        <nav aria-label="Notes sections" className="notes-tabs">
          {tabs.map((tab) => (
            <Link key={tab.id} to={tab.to} aria-current={tab.id === current ? 'true' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      {lede ? (
        <div className="notes-header__intro">
          <p className="lede">{lede}</p>
          {action}
        </div>
      ) : null}
    </header>
  );
}
