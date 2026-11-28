---
title: Fin Tracker
summary: A private household budget app that only two people can reach. How it works, how it's protected, and what I learned building it.
---

- **What:** a web app for our household budget: bills, credit card statements, income and what's paid each month.
- **Who uses it:** two people, every week.
- **My role:** requirements, design and security decisions, setting up the identity layer (Cloudflare Zero Trust), testing. Built with an AI coding assistant.
- **Stack:** React, TypeScript, Node.js, SQLite, Docker, Fly.io, Cloudflare Tunnel and Cloudflare Access.
- **Status:** live since November 2026.

<p class="case-study__note">Screenshots on this page use made-up demo data.</p>

## Why I built it

We ran our budget in a Notion page for years. Every month meant copying bills by hand, working out which month a credit card purchase belongs to, and adding up totals. Budgeting apps didn't match how we work: our paycheques at the end of one month pay the next month's bills.

I wanted an app that follows that rule. I also wanted to practise securing a real system that holds sensitive data, from login to backups.

## What it does

<figure class="case-study__figure">
<img src="/projects/fin-tracker/month.webp" alt="Month page: totals for income, expenses, paid, still to pay and left over, then lists of bills to pay and income, each with a status such as Upcoming or Paid." width="1600" height="1029" loading="lazy" decoding="async">
<figcaption>The Month page: what's coming in, what's going out, and what's already paid.</figcaption>
</figure>

- **One page per budget month.** Each bill, card bill and paycheque has a real date and a budget month. A paycheque on November 25 counts in December, because it pays December's bills.
- **Recurring bills and income** fill each month automatically. A change can start from a chosen month, so past months never change.
- **Credit cards:** each purchase lands in the month its statement is paid, based on the card's closing day.
- **Statement import:** upload the bank's CSV, check a preview, save. Purchases already saved are flagged, card payments are left out, and the app remembers the name and category you give each store.
- **Dashboard:** a year of income against expenses, and spending by category against the plan.

<figure class="case-study__figure">
<img src="/projects/fin-tracker/import.webp" alt="Import dialog: a list of statement lines with editable names and categories. Two lines are unticked and marked already added, one is marked pending, one is a refund." width="1600" height="1029" loading="lazy" decoding="async">
<figcaption>Importing a statement. Nothing is saved until you confirm the preview.</figcaption>
</figure>

## How it's protected

The app holds our financial history, so I treated access as the main feature, not an add-on. A request has to pass two independent checks, and there is no direct way to reach the server at all.

<ol class="flow" aria-label="How a request reaches the app">
<li><strong>Browser or phone</strong><span>One of the two of us.</span></li>
<li><strong>Cloudflare Access</strong><span>Login, then a policy that allows two email addresses. Adds a signed token.</span></li>
<li><strong>Cloudflare Tunnel</strong><span>An outbound connection from the server. No open ports.</span></li>
<li><strong>The app, on Fly.io in Toronto</strong><span>Listens on localhost only. Checks the token again.</span></li>
<li><strong>SQLite on an encrypted volume</strong><span>Backed up daily, with a copy kept off the server.</span></li>
</ol>

### No public door

The server has no public IP address and no open port. A small connector on the server opens an outbound tunnel to Cloudflare, and requests come back through it. Someone scanning the internet finds nothing to connect to.

### Login at the edge

Cloudflare Access sits in front of the app as an *identity-aware proxy*. Every request needs a valid session, and the policy allows exactly two people. One signs in with single sign-on through an existing account; the other gets a one-time code by email. Sessions last two hours, because the data is financial. This is the zero trust idea: being able to reach the network gives you nothing, and each request has to prove who it's from.

### A second check inside the app

After login, Cloudflare adds a signed JSON Web Token (JWT) to each request. The app verifies it itself, with Node's built-in crypto and no extra library:

| Check | Why |
|---|---|
| Algorithm must be RS256, never chosen by the token | Blocks unsigned (`alg: none`) and algorithm-confusion tokens |
| Signature against Cloudflare's published keys | Blocks forged or edited tokens |
| Audience matches this application | A valid token for another app doesn't work here |
| Issuer matches our Cloudflare team | Tokens from another team don't work |
| Not expired, already valid | Old tokens can't be replayed |
| Email is on the app's own allowlist | A policy changed by mistake still doesn't let others in |

If the settings are missing, the app refuses to start rather than run without the check. Each check was tested with a fake identity provider signing bad tokens. On the live server, a request without a token, or with a forged one, gets a 403.

### Everything else

- **Secrets** (tunnel token, application ID, allowed emails) live in the host's encrypted secret store. They are not in the code, the image or the repository. The tunnel token went from the clipboard straight to the host, so it never appeared on screen.
- **Input:** the server checks every field (types, ranges, real dates, known cards and categories), and every database query uses parameters. A statement import is saved all at once or not at all.
- **Browser protections:** a Content-Security-Policy, Host and Origin checks, and JSON-only writes, so another website can't send requests on your behalf.
- **The container** runs as a non-root user, and the database file is readable by that user only.
- **Backups** are kept in three places: daily copies on the server, volume snapshots at the host, and a daily copy to cloud storage outside the host. Each copy is checked before it's kept.

## Decisions and trade-offs

- **An identity-aware proxy instead of my own login page.** No passwords stored in the app, and stronger sign-in options are a setting away. The trade-off is depending on one provider, which is why the app checks the token again.
- **No bank connections.** Statements are downloaded and imported by hand, so no bank credentials are stored anywhere. The cost is about two minutes a week.
- **A separate domain and a neutral subdomain.** Certificate transparency logs make every subdomain name public, so the name says nothing about what's behind it.
- **A small server instead of a laptop at home.** It's always on, and the laptop can be off. Because the data no longer lives on my own computer, off-host backups became a requirement, not a nice-to-have.

## How I built it

I built Fin Tracker with Claude Code, an AI coding assistant. I decided what the app should do and how it should be protected, chose the hosting and identity setup, configured Cloudflare Zero Trust myself, and reviewed and tested the changes.

Working this way taught me to write precise requirements, to ask for evidence such as tests and logs instead of trusting output, and to keep secrets out of the conversation entirely.

## What's next

- **Phishing-resistant sign-in:** require passkeys in the access policy, not only an emailed code.
- **An audit log** of who changed what, using the identity the app already gets from the token.
- **Roles:** a read-only role, to practise authorization beyond "allowed or not".

## What I learned

- **Identity is the perimeter.** With no open ports, the only way in is to prove who you are. That makes the login policy, the session length and the token checks the real security boundary.
- **Defence in depth is concrete.** The proxy and the app check different things in different places, so one wrong setting doesn't expose the data.
- **Operations are part of security.** Backups, restore steps, a way to turn the app off quickly and a written runbook matter as much as the login.
