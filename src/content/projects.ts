import type { Project, UpcomingProject } from './types';

/** Projects, labs and write-ups, newest first. When a project from `comingSoon` starts, move it here as a full entry. */
export const projects: Project[] = [
  {
    slug: 'fin-tracker',
    title: 'Fin Tracker',
    summary:
      'A household budget app that only two people can reach, behind a zero trust login, with no open ports on the server.',
    status: 'completed',
    period: '2026',
    goal: 'Replace our Notion budget with an app that fits how we budget, and protect it like a real system that holds sensitive data.',
    tools: [
      'Cloudflare Access (zero trust)',
      'JWT verification',
      'Cloudflare Tunnel',
      'React',
      'TypeScript',
      'Node.js',
      'SQLite',
      'Docker',
      'Fly.io',
    ],
    whatIDid: [
      'Put the app behind Cloudflare Access, so only two allowed people can sign in, and gave the server no public address.',
      'Had the app check every Cloudflare Access token itself: signature, audience, issuer, expiry and an email allowlist.',
      'Hosted it with Docker on Fly.io in Toronto, with secrets kept out of the code and daily backups in three places.',
      'Added credit card statement import with a preview, duplicate detection and server-side checks on every row.',
    ],
    whatILearned:
      'A login in front of an app removes a lot of risk, but the app should still check who is calling. With two independent checks, one mistake is not enough to expose the data.',
    image: {
      src: '/projects/fin-tracker/month.webp',
      alt: 'The Month page of Fin Tracker with made-up data: totals for income, expenses, paid and still to pay, and a list of bills.',
      width: 1600,
      height: 1029,
    },
    caseStudy: 'fin-tracker',
  },
  {
    slug: 'this-website',
    title: 'This website',
    summary: 'My personal site, rebuilt in React to be simple, accessible and secure.',
    status: 'completed',
    period: '2026',
    goal: 'Replace my old Angular site with a portfolio that shows my focus on identity.',
    tools: ['React', 'TypeScript', 'Vite', 'Content-Security-Policy', 'GitHub Actions', 'GitHub Pages'],
    whatIDid: [
      'Built it to be keyboard-friendly, with light and dark themes.',
      'Added a strict Content-Security-Policy and left out trackers and third-party scripts.',
      'Built a notes section from Markdown files, with flashcards that save progress only in the visitor’s browser.',
      'Set up automatic checks and deployment with GitHub Actions.',
    ],
    whatILearned:
      'Security choices shape design choices. GitHub Pages cannot send every security header, so moving to a host that can is my next step.',
    links: [{ label: 'Source code on GitHub', href: 'https://github.com/CintiaSchutt/cs-website' }],
  },
];

/** Planned projects, in the order they will be built. Shown under "Coming soon" on the Projects page. */
export const comingSoon: UpcomingProject[] = [
  {
    title: 'Single sign-on with OpenID Connect',
    summary: 'Signing users in to a small app and API through an identity provider.',
  },
  {
    title: 'Joiner, mover, leaver automation',
    summary: 'Creating, updating and disabling accounts automatically from an HR file.',
  },
  {
    title: 'Role-based access and access reviews',
    summary: 'A small role model and a script that flags excess or unused access.',
  },
  {
    title: 'SAML next to OIDC',
    summary: 'The same app connected both ways, and what is actually different.',
  },
  {
    title: 'Passkeys in Spring Boot',
    summary: 'Passwordless sign-in with WebAuthn.',
  },
  {
    title: 'Identity configuration as code',
    summary: 'Identity provider settings managed with Terraform and a CI pipeline.',
  },
];
