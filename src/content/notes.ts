import { Marked, type Tokens } from 'marked';
import { roadmap, type RoadmapArea } from './notes-roadmap';

/**
 * Study notes, one Markdown file per topic in src/content/notes/.
 *
 * Each file starts with a small header between --- lines:
 *
 *   ---
 *   title: OpenID Connect
 *   summary: One sentence shown in the topic list.
 *   ---
 *
 * The file name is the topic's slug in notes-roadmap.json: oidc.md is /notes/oidc.
 * The roadmap decides each note's area and order.
 *
 * A fenced block with the language "flashcards" holds the note's cards, studied
 * at /notes/flashcards#<slug>. The block and its "## Flashcards" heading are
 * left out of the note, which links to the deck at the end instead.
 * Cards are separated by a blank line; each has a "Q:" line and an "A:" line
 * (the answer may continue on the next lines). Inline Markdown works in both.
 */

export interface Note {
  slug: string;
  title: string;
  /** The roadmap area, or undefined for a note not in the roadmap. */
  area?: RoadmapArea;
  summary: string;
  html: string;
  cards: Flashcard[];
}

export interface Flashcard {
  /** Stable while the question's wording is unchanged. Used to save progress. */
  id: string;
  /** Inline HTML. */
  question: string;
  /** Inline HTML. */
  answer: string;
}

const files = import.meta.glob('./notes/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

export function parseFrontMatter(source: string): { data: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const index = line.indexOf(':');
    if (index > 0) data[line.slice(0, index).trim()] = line.slice(index + 1).trim();
  }
  return { data, body: source.slice(match[0].length) };
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

type RendererThis = { parser: { parseInline: (tokens: Tokens.Generic[]) => string } };

/** Every note opens with its definition, so the page shows it as the intro, without this heading. */
const INTRO_HEADING = /^\s*## In one sentence\s+/;

const FLASHCARD_SECTION = /^(?:## Flashcards\s+)?```flashcards\n[\s\S]*?^```\s*?$/gm;

/** The cards in a note's "flashcards" blocks. */
function flashcardsIn(slug: string, body: string): Flashcard[] {
  const marked = new Marked();
  const inline = (source: string) => marked.parseInline(source, { async: false });
  return marked
    .lexer(body)
    .filter((token): token is Tokens.Code => token.type === 'code' && token.lang === 'flashcards')
    .flatMap((block) => block.text.split(/\n\s*\n/))
    .map((card) => /^Q:\s*([\s\S]+?)\n\s*A:\s*([\s\S]+)$/.exec(card.trim()))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(([, question, answer]) => ({
      id: `${slug}:${question.trim()}`,
      question: inline(question.trim()),
      answer: inline(answer.replace(/\s*\n\s*/g, ' ').trim()),
    }));
}

/** Markdown to HTML with the site's rules (headings from h2 with ids, external links in a new tab). Also used by case studies. */
export function render(body: string): string {
  const used = new Set<string>();
  const marked = new Marked({
    renderer: {
      // External links open in a new tab, like components/ExternalLink.tsx.
      // Links between notes (/notes/...) keep marked's default output.
      link(this: RendererThis, { href, title, tokens }: Tokens.Link) {
        if (!/^https?:\/\//i.test(href)) return false;
        const inner = this.parser.parseInline(tokens);
        const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : '';
        return `<a href="${escapeAttribute(href)}"${titleAttribute} target="_blank" rel="noopener noreferrer">${inner}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
      },
      heading(this: RendererThis, { tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        // Notes start at h2: the page title is the only h1.
        const level = Math.min(Math.max(depth, 2), 6);
        let id = slugify(inner) || 'section';
        while (used.has(id)) id += '-1';
        used.add(id);
        return `<h${level} id="${id}" tabindex="-1">${inner}</h${level}>\n`;
      },
    },
  });
  return marked.parse(body, { async: false });
}

const areaForSlug = new Map(roadmap.flatMap((area) => area.topics.map((topic) => [topic.slug, area])));

const notesBySlug = new Map<string, Note>(
  Object.entries(files).map(([file, source]) => {
    const slug = file.replace(/^.*\/|\.md$/g, '');
    const { data, body } = parseFrontMatter(source);
    const note: Note = {
      slug,
      title: data.title ?? slug,
      area: areaForSlug.get(slug),
      summary: data.summary ?? '',
      html: render(body.replace(INTRO_HEADING, '').replace(FLASHCARD_SECTION, '')),
      cards: flashcardsIn(slug, body),
    };
    return [slug, note];
  }),
);

/** An area's published notes, in roadmap order. */
export function notesInArea(area: RoadmapArea): Note[] {
  return area.topics.map((topic) => notesBySlug.get(topic.slug)).filter((note): note is Note => !!note);
}

/** The note after this one, in roadmap order. */
export function noteAfter(note: Note): Note | undefined {
  const inOrder = roadmap.filter((area) => area.section === note.area?.section).flatMap(notesInArea);
  const index = inOrder.indexOf(note);
  return index === -1 ? undefined : inOrder[index + 1];
}

export function noteForSlug(slug: string): Note | undefined {
  return notesBySlug.get(slug);
}
