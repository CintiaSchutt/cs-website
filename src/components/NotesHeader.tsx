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
}

/** Title on the left, Identity / OSINT / Flashcards switch on the right. */
export function NotesHeader({ title, current, lede }: Props) {
  return (
    <header className="notes-header">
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
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}
