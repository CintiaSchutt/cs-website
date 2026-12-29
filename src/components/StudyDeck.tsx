import { useEffect, useRef, useState } from 'react';
import type { Flashcard } from '../content/notes';
import { loadKnown, saveKnown } from '../lib/flashcard-progress';

interface Props {
  title: string;
  cards: Flashcard[];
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
export function StudyDeck({ title, cards }: Props) {
  const [known, setKnown] = useState(loadKnown);
  // A round starts with the cards not known yet, or with the full deck when all are known.
  const [round, setRound] = useState(() => {
    const learning = cards.filter((card) => !known.has(card.id));
    return learning.length > 0 ? learning : cards;
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const card: Flashcard | undefined = round[index];
  const finished = card === undefined;
  const answered = round.slice(0, index);
  const knownInRound = answered.filter((item) => known.has(item.id)).length;
  const learningInDeck = cards.filter((item) => !known.has(item.id));

  const mark = (knowsIt: boolean) => {
    if (!card) return;
    const next = new Set(known);
    if (knowsIt) next.add(card.id);
    else next.delete(card.id);
    setKnown(next);
    saveKnown(next);
    setIndex(index + 1);
    setFlipped(false);
  };

  const start = (nextRound: Flashcard[]) => {
    setRound(nextRound);
    setIndex(0);
    setFlipped(false);
  };

  // Space flips; the arrows answer. Buttons and links keep their own Space key.
  useEffect(() => {
    if (finished) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key === 'ArrowRight') mark(true);
      else if (event.key === 'ArrowLeft') mark(false);
      else if (event.key === ' ' && !(event.target as HTMLElement).closest('button, a, input')) {
        setFlipped((value) => !value);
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
        </div>
      </section>
    );
  }

  return (
    <section className="study" aria-label={title}>
      <div className="study__bar">
        <span>{title}</span>
        <span>
          {index + 1} of {round.length}
        </span>
      </div>

      {/* The key gives each card a fresh element, so the next answer never shows while a card turns back. */}
      <button type="button" className="study__card" onClick={() => setFlipped(!flipped)}>
        <span key={`${card.id}:${index}`} className="study__inner" data-flipped={flipped}>
          <span className="study__face study__face--question" aria-hidden={flipped}>
            <span dangerouslySetInnerHTML={{ __html: card.question }} />
          </span>
          <span className="study__face study__face--answer" aria-hidden={!flipped}>
            <span dangerouslySetInnerHTML={{ __html: card.answer }} />
          </span>
        </span>
      </button>
      <p
        className="visually-hidden"
        aria-live="polite"
        dangerouslySetInnerHTML={{ __html: flipped ? card.answer : card.question }}
      />

      <div className="study__actions">
        <span className="study__count">Still learning {index - knownInRound}</span>
        <button type="button" className="study__mark" onClick={() => mark(false)} aria-label="Still learning">
          <span aria-hidden="true">✕</span>
        </button>
        <button
          type="button"
          className="study__mark study__mark--known"
          onClick={() => mark(true)}
          aria-label="Know it"
        >
          <span aria-hidden="true">✓</span>
        </button>
        <span className="study__count">Know it {knownInRound}</span>
      </div>

      <div className="study__footer">
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setRound([...answered, ...shuffled(round.slice(index))]);
            setFlipped(false);
          }}
        >
          Shuffle
        </button>
        <span className="study__keys">Space to flip, ← still learning, → know it</span>
      </div>
    </section>
  );
}
