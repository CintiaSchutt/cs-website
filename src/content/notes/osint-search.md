---
title: Search engines
summary: Google dorking, other search engines, and lists of OSINT tools.
---

## In one sentence

Search engines already know a lot. **Operators** are small commands that help you ask for exactly what you need.

## Google dorking

*Google dorking* means using these operators to find pages that a normal search would bury.

| Type this | To find |
| --- | --- |
| `"Your Name"` | These exact words |
| `"Your * Name"` | Any word in the middle |
| `site:example.com` | One website only |
| `site:.ca` | Sites ending in .ca |
| `filetype:pdf` | One type of file |
| `-word` | Results **without** that word |
| `before:2020` | Pages from before a date (or `after:`) |

Don't put a space after the colon. You can combine them:

```
"Your Name" site:.ca filetype:pdf
"Your Name" -site:linkedin.com
```

The [Google Hacking Database](https://www.exploit-db.com/google-hacking-database) lists searches that expose files by mistake. Use it to check a site **you own**. Finding something in Google doesn't give you permission to open or use it.

**Protect yourself:** search for your name with `filetype:pdf`. Take old résumés offline, and leave your address and phone number out of public ones.

## Other search engines

Each one gives different results, so try at least two.

- [DuckDuckGo](https://duckduckgo.com): doesn't track your searches.
- [Startpage](https://www.startpage.com): Google results, with more privacy. Its "Anonymous View" opens pages through a proxy.
- [Bing](https://www.bing.com): Microsoft's own results.
- [Yandex](https://yandex.com): a Russian search engine, strong for that region and for images. Avoid searching for private details there.

**Protect yourself:** if you remove a result from Google, check the others too.

## Lists of tools

> **Careful:** these lists are long, and nobody checks every link every day. Don't install anything or pay for a tool you don't know. For a simple check of yourself, you don't need them: follow [Check what's public about you](/notes/privacy-check).

- [Bellingcat's toolkit](https://bellingcat.gitbook.io/toolkit): tools chosen and explained by investigators. Start here.
- [OSINT Framework](https://osintframework.com): a map of tools by topic.
- [IntelTechniques](https://inteltechniques.com/tools): search forms, plus a good [data removal guide](https://inteltechniques.com/workbook.html).
- [cipher387's collection](https://cipher387.github.io/): hundreds of tools.

## Sources

- Google: [Refine Google searches](https://support.google.com/websearch/answer/2466433)
