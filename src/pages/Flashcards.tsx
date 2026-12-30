import { NotesHeader } from '../components/NotesHeader';
import { StudyDeck } from '../components/StudyDeck';
import { notesInArea, type Flashcard } from '../content/notes';
import { areaPath, roadmap } from '../content/notes-roadmap';
import { loadKnown } from '../lib/flashcard-progress';
import { Link, useRouter } from '../router';

interface Deck {
  id: string;
  title: string;
  cards: Flashcard[];
  notesPath: string;
}

/** One deck per area, chosen by the URL's #fragment (#foundations). */
const decks: Deck[] = roadmap
  .map((area) => ({
    id: area.id,
    title: area.name,
    cards: notesInArea(area).flatMap((note) => note.cards),
    notesPath: areaPath(area),
  }))
  .filter((deck) => deck.cards.length > 0);

function progress(cards: Flashcard[], known: Set<string>): string {
  const count = cards.filter((card) => known.has(card.id)).length;
  return count === 0 ? `${cards.length} cards` : `${count} of ${cards.length} known`;
}

export function Flashcards() {
  const { hash } = useRouter();
  const deck = decks.find(({ id }) => id === hash.slice(1));

  if (deck) {
    return (
      <div className="container page">
        <NotesHeader title={deck.title} parent={{ label: 'Flashcards', to: '/notes/flashcards' }} />
        <StudyDeck key={deck.id} title={deck.title} cards={deck.cards} notesPath={deck.notesPath} />
      </div>
    );
  }

  const known = loadKnown();
  return (
    <div className="container page">
      <NotesHeader title="Flashcards" current="flashcards" />
      <ul className="tiles">
        {decks.map(({ id, title, cards }) => (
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
