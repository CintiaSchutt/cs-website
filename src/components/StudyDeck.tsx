import { useEffect, useRef, useState } from 'react';
import type { Flashcard } from '../content/notes';
import { loadKnown, saveKnown } from '../lib/flashcard-progress';
import { Link } from '../router';

interface Props {
  title: string;
  cards: Flashcard[];
  /** Where the deck's notes are, offered at the end of a round. */
  notesPath: string;
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** One card at a time: flip it, then mark it "Know it" or "Still learning". */
export function StudyDeck({ title, cards, notesPath }: Props) {
  const [known, setKnown] = useState(loadKnown);
  // A round starts with the cards not known yet, or with the full deck when all are known.
  const [round, setRound] = useState(() => {
    const learning = cards.filter((card) => !known.has(card.id));
    return learning.length > 0 ? learning : cards;
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // Answering unlocks once the answer has been seen, and stays unlocked if the card is turned back.
  const [seen, setSeen] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const card: Flashcard | undefined = round[index];
  const finished = card === undefined;
  const answered = round.slice(0, index);
  const knownInRound = answered.filter((item) => known.has(item.id)).length;
  const learningInDeck = cards.filter((item) => !known.has(item.id));

  const flip = () => {
    setFlipped(!flipped);
    setSeen(true);
  };

  const showCard = (nextIndex: number) => {
    setIndex(nextIndex);
    setFlipped(false);
    setSeen(false);
  };

  const mark = (knowsIt: boolean) => {
    if (!card || !seen) return;
    const next = new Set(known);
    if (knowsIt) next.add(card.id);
    else next.delete(card.id);
    setKnown(next);
    saveKnown(next);
    showCard(index + 1);
    // The answer buttons hide again, so keyboard focus goes back to the card.
    cardRef.current?.focus({ preventScroll: true });
  };

  const start = (nextRound: Flashcard[]) => {
    setRound(nextRound);
    showCard(0);
  };

  // Space flips; the arrows answer. Buttons and links keep their own Space key.
  useEffect(() => {
    if (finished) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key === 'ArrowRight') mark(true);
      else if (event.key === 'ArrowLeft') mark(false);
      else if (event.key === ' ' && !(event.target as HTMLElement).closest('button, a, input')) {
        flip();
      } else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  // The answer buttons disappear at the end, so move focus to the result.
  useEffect(() => {
    if (finished) resultRef.current?.focus();
  }, [finished]);

  if (finished) {
    return (
      <section className="study" aria-label={title}>
        <div className="study__result">
          <h2 ref={resultRef} tabIndex={-1}>
            {knownInRound} of {round.length} known
          </h2>
          <p>
            {learningInDeck.length === 0
              ? 'You know every card in this deck.'
              : `${learningInDeck.length} still to learn in this deck.`}
          </p>
        </div>
        <div className="study__actions">
          {learningInDeck.length > 0 ? (
            <button type="button" className="button button--primary" onClick={() => start(learningInDeck)}>
              Keep learning ({learningInDeck.length})
            </button>
          ) : null}
          <button type="button" className="button button--secondary" onClick={() => start(cards)}>
            Study all {cards.length}
          </button>
          <Link to={notesPath} className="arrow-link">
            Read the notes <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="study" aria-label={title}>
      <div className="study__bar">
        <span>
          {index + 1} of {round.length}
        </span>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setRound([...answered, ...shuffled(round.slice(index))]);
            showCard(index);
          }}
        >
          Shuffle
        </button>
      </div>

      <div className="study__progress" aria-hidden="true">
        <div style={{ transform: `scaleX(${index / round.length})` }} />
      </div>

      {/* The key gives each card a fresh element, so the next answer never shows while a card turns back. */}
      <button ref={cardRef} type="button" className="study__card" onClick={flip}>
        <span key={`${card.id}:${index}`} className="study__inner" data-flipped={flipped}>
          <span className="study__face study__face--question" aria-hidden={flipped}>
            <span dangerouslySetInnerHTML={{ __html: card.question }} />
            <span className="study__hint">Show answer</span>
          </span>
          <span className="study__face study__face--answer" aria-hidden={!flipped}>
            <span dangerouslySetInnerHTML={{ __html: card.answer }} />
            <span className="study__hint">Show question</span>
          </span>
        </span>
      </button>
      <p
        className="visually-hidden"
        aria-live="polite"
        dangerouslySetInnerHTML={{ __html: flipped ? card.answer : card.question }}
      />

      <div className="study__actions study__answers" data-ready={seen}>
        <button type="button" className="study__mark" onClick={() => mark(false)}>
          <span aria-hidden="true">✕</span>
          Still learning
        </button>
        <button type="button" className="study__mark study__mark--known" onClick={() => mark(true)}>
          <span aria-hidden="true">✓</span>
          Know it
        </button>
      </div>
    </section>
  );
}
