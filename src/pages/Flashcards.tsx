import { NotesHeader } from '../components/NotesHeader';
import { StudyDeck } from '../components/StudyDeck';
import { noteForSlug, notesInArea, type Flashcard } from '../content/notes';
import { roadmap } from '../content/notes-roadmap';
import { loadKnown } from '../lib/flashcard-progress';
import { Link, useRouter } from '../router';

interface Deck {
  id: string;
  title: string;
  cards: Flashcard[];
}

const areaDecks: Deck[] = roadmap
  .map((area) => ({ id: area.id, title: area.name, cards: notesInArea(area).flatMap((note) => note.cards) }))
  .filter((deck) => deck.cards.length > 0);

/** A deck is a whole area (#foundations) or a single note (#oidc). */
function deckForId(id: string): Deck | undefined {
  const note = noteForSlug(id);
  return areaDecks.find((deck) => deck.id === id) ?? (note?.cards.length ? { ...note, id } : undefined);
}

export function Flashcards() {
  const { hash } = useRouter();
  const deck = deckForId(hash.slice(1));

  if (deck) {
    return (
      <div className="container page">
        <NotesHeader title="Flashcards" current="flashcards" />
        <StudyDeck key={deck.id} title={deck.title} cards={deck.cards} />
        <p className="study__back">
          <Link to="/notes/flashcards">All decks</Link>
        </p>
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
              {cards.filter((card) => known.has(card.id)).length} of {cards.length} known
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
