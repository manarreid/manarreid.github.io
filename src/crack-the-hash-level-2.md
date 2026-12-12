---
author: Manar Eid
pubDatetime: 2026-07-02T20:00:00Z
title: "Crack The Hash: Level 2 — what I learned about hash cracking"
slug: crack-the-hash-level-2
draft: true
tags:
  - writeup
  - tryhackme
  - cryptography
description: "Working through nine different hashes taught me more about wordlist strategy than about any single tool."
---

> Room: Crack The Hash, Level 2 (TryHackMe)
> This post explains the method and the tools, not the answers. No flags or cracked passwords are included.

## What this room is about

Level 2 gives nine hashes, each generated from a different kind of source: a name, a place, a phone number, song lyrics, a scraped webpage, and a rockyou-style password. Each one also uses a different hash algorithm (MD5, SHA1, SHA3-512, bcrypt-style crypt, blake2) and a different "mutation" (a transformation applied to the base word before hashing, like capitalizing it or appending a number).

The real lesson isn't about any one hash. It's that **cracking a hash is really a wordlist problem**: once you know the hash algorithm, the hard part is generating a wordlist that actually contains the plaintext.

## Tools I used

| Tool | What it's for |
|---|---|
| `hashid` | Guess the hash algorithm from its length/format |
| `hashcat` | Crack a hash against a wordlist, with optional mutation rules |
| `mentalist` | Build custom wordlists with rule-based mutations (GUI) |
| `cupp` | Generate a wordlist from personal info (names, dates) |
| `pydictor` / `crunch` | Generate wordlists from a pattern, e.g. fixed-length digit strings |
| `cewl` | Scrape a webpage and build a wordlist from the words on it |
| `lyricsgenius` | Pull song lyrics via the Genius API, for lyric-based wordlists |

## Walkthrough by category

### Name-based hashes (challenges 1–2, 4)

For a hash made from a common first name, the base wordlist is a names list (English male/female names), and the "mutation" is a small transformation layer on top — border mutation (adding characters at the start/end), case mutation, and so on. `hashid` confirms the algorithm first; then `hashcat` runs the wordlist with a matching rule file, or a custom rule built in `mentalist` when the built-in rules don't cover the mutation described.

### Place name (challenge 3)

Same idea with a geography wordlist instead of a names list — a list of towns, this time with a different mutation ("freak" mutation, meaning leetspeak-style character substitution), built and tested in `mentalist`.

### Phone number (challenge 6)

This is a pure wordlist-generation problem, not a cracking problem: the hash is of a phone number. The two options were (a) generate every 7-digit combination and prepend the fixed country code to each line, or (b) generate the full number length directly with a pattern tool. I used `pydictor`'s digit-string generation rather than the prepend approach — both work, and the generator is simpler to get right the first time.

### Song lyrics (challenge 5)

This one had a real detour. `lyricpass`, an older tool for building lyric-based wordlists, scrapes genius.com directly — and it no longer works, because Genius changed its page structure. Rather than patch the scraper, I switched to `lyricsgenius`, which uses Genius's official API:

1. Create a free account on genius.com.
2. Go to `genius.com/api-clients` and register a new API client (the form accepts placeholder info for a personal project).
3. Copy the client access token.
4. Use `lyricsgenius` with that token to pull every lyric for the artist named in the challenge.
5. Clean the output (strip blank lines) before feeding it to `hashcat`:

```bash
cat "saved_artist_lyrics_<artist>.txt" | grep -v '^$' > lyrics_clean.txt
```

**Lesson:** when a tool depends on scraping a site that changes often, check whether the site has an official API first. It's slower to set up (you need an account and a token) but far more reliable than fighting a scraper that breaks every time the page layout changes.

### Scraped webpage (challenge 8)

Similar idea in reverse: here the source word list legitimately comes from a specific webpage's content, so `cewl` is the right tool — point it at the URL named in the challenge and it builds a wordlist from the words it finds there, which then gets fed through a repetition-style mutation.

### Rockyou, no mutation (challenges 7, 9)

The two hardest-looking hashes by algorithm (SHA3-512, and a crypt-style hash) turned out to be the most "ordinary" — a plain rockyou wordlist with no mutation. The algorithm only changes how long the attempt takes, not the method. The crypt-style hash in particular is noticeably slower to crack than MD5/SHA1, because it is a deliberately slow hash — proof, inside the room itself, of why password-storage schemes prefer slow hashing algorithms.

## What I learned

- **Identify before you crack.** `hashid` first, every time — guessing the algorithm wrong wastes an entire wordlist run.
- **The mutation is the real puzzle, not the hash.** Once the base wordlist and the mutation are both right, `hashcat` does the rest.
- **Prefer an official API over scraping** when one exists — it survives site redesigns that break scrapers.
- **Slow hashes are slow on purpose.** The difference in cracking time between MD5 and a crypt-style hash is the whole point of using the latter for real password storage.

## Further reading

- [hashcat wiki: example hashes](https://hashcat.net/wiki/doku.php?id=example_hashes)
- [lyricsgenius documentation](https://lyricsgenius.readthedocs.io/)
