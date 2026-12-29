import { NotesHeader } from '../components/NotesHeader';
import { StudyDeck } from '../components/StudyDeck';
import { noteForSlug, notesInArea, type Flashcard } from '../content/notes';
import { areaPath, roadmap } from '../content/notes-roadmap';
import { loadKnown } from '../lib/flashcard-progress';
import { Link, useRouter } from '../router';

interface Deck {
  id: string;
  title: string;
  cards: Flashcard[];
  notesPath: string;
  /** Where the back link goes: a note's deck returns to that note. */
  parent: { label: string; to: string };
}

const areaDecks: Deck[] = roadmap
  .map((area) => ({
    id: area.id,
    title: area.name,
    cards: notesInArea(area).flatMap((note) => note.cards),
    notesPath: areaPath(area),
    parent: { label: 'Flashcards', to: '/notes/flashcards' },
  }))
  .filter((deck) => deck.cards.length > 0);

/** A deck is a whole area (#foundations) or a single note (#oidc). */
function deckForId(id: string): Deck | undefined {
  const areaDeck = areaDecks.find((deck) => deck.id === id);
  if (areaDeck) return areaDeck;
  const note = noteForSlug(id);
  if (!note || note.cards.length === 0) return undefined;
  const notesPath = `/notes/${id}`;
  return { id, title: 'Flashcards', cards: note.cards, notesPath, parent: { label: note.title, to: notesPath } };
}

function progress(cards: Flashcard[], known: Set<string>): string {
  const count = cards.filter((card) => known.has(card.id)).length;
  return count === 0 ? `${cards.length} cards` : `${count} of ${cards.length} known`;
}

export function Flashcards() {
  const { hash } = useRouter();
  const deck = deckForId(hash.slice(1));

  if (deck) {
    return (
      <div className="container page">
        <NotesHeader title={deck.title} parent={deck.parent} />
        <StudyDeck key={deck.id} title={deck.title} cards={deck.cards} notesPath={deck.notesPath} />
      </div>
    );
  }

  const known = loadKnown();
  return (
    <div className="container page">
      <NotesHeader title="Flashcards" current="flashcards" />
      <ul className="tiles">
        {areaDecks.map(({ id, title, cards }) => (
          <li key={id} className="tile">
            <h2>
              <Link to={`/notes/flashcards#${id}`} className="tile__link">
                {title}
              </Link>
            </h2>
            <p className="tile__meta">
              {progress(cards, known)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
