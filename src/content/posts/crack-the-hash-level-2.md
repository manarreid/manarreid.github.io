---
author: Manar Eid
pubDatetime: 2026-07-02T20:00:00Z
title: "Crack The Hash: Level 2 — what nine hashes taught me about wordlists"
draft: false
tags:
  - writeup
  - ctf
  - cryptography
description: "Nine hashes, nine different sources, one lesson: cracking a hash is really a wordlist problem."
---

> Challenge: Crack The Hash, Level 2 (TryHackMe)
> This post explains the method and the tools. The line that shows each cracked password is blacked out in the screenshots — work it out yourself if you're doing the room.

## What this room is about

Nine hashes. Each one is built from a different kind of source — a common first name, a Mexican town, my own name, song lyrics, a phone number, a scraped webpage, a rockyou-style leaked password — and hashed with a different algorithm (MD5, SHA1, SHA3-512, blake2, SHA512-crypt). Some also have a "mutation" applied to the plaintext before hashing: a small, rule-based transformation like adding characters at the edges, leetspeak substitution, or flipping case.

The algorithm barely matters once you know what it is. The actual work is **building a wordlist that contains the right word, in the right form.** That's the one idea behind every challenge below.

## Tools

| Tool | What I used it for |
|---|---|
| `wordlistctl` | Download ready-made wordlists (names, cities) from BlackArch's list |
| `john` | Crack a hash against a wordlist, with optional mutation rules |
| `mentalist` | Build a custom mutation chain (e.g. letter → leetspeak substitution) on top of a base wordlist, with a GUI |
| `ttpassgen` | Generate a wordlist from a pattern — fixed-length digit strings, combined prefixes |
| `lyricsgenius` | Pull an artist's lyrics via the official Genius API |
| `cewl` | Scrape a webpage and build a wordlist from the words on it |

## Challenge 1 & 2: common first names (MD5, border mutation)

**Source:** an English male name and an English female name. **Mutation:** border — characters added at the start/end (a digit, a symbol).

I fetched ready-made name wordlists instead of building my own:

```bash
cd /opt/wordlistctl
python3 wordlistctl.py fetch malenames
python3 wordlistctl.py fetch malenames -d   # decompress
```

![fetching and decompressing male/female name wordlists](/images/posts/crack-the-hash-level-2/ch1-2-names-fetch.png)
![the resulting wordlist files](/images/posts/crack-the-hash-level-2/ch1-2-names-ls.png)

Rather than guess the exact mutation by hand, I let John's built-in rule set handle it — `--rules=All` tries a large library of common mutations (appending digits/symbols, case changes, etc.) against every word in the list, one run per hash:

```bash
john hash.txt --format=Raw-MD5 --wordlist=/usr/share/wordlists/misc/top_1000_usa_malenames_english.txt --rules=All
john hash.txt --format=Raw-MD5 --wordlist=/usr/share/wordlists/misc/top_1000_usa_femalenames_english.txt --rules=All
```

![both hashes cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch1-2-names-crack-REDACTED.png)

**Lesson:** when you don't know the exact mutation, a broad rule set is often faster than reasoning it out — let the tool try the common cases before building anything custom.

## Challenge 3: a Mexican town name (MD5, freak mutation)

**Source:** a town in Mexico. **Mutation:** "freak" — leetspeak-style character substitution (`a → @`, `e → 3`, etc.).

```bash
python3 wordlistctl.py search cities
python3 wordlistctl.py fetch cities -d
```

![searching for and fetching a cities wordlist](/images/posts/crack-the-hash-level-2/ch3-cities-search.png)
![downloading the cities list](/images/posts/crack-the-hash-level-2/ch3-cities-fetch.png)

This mutation isn't in John's default rule library in a form specific enough to rely on, so I built it explicitly in **Mentalist**: base words from the cities list, then a substitution node mapping each letter to its leetspeak equivalent.

![Mentalist chain: Cities.dic as base words, a full letter-substitution node on top](/images/posts/crack-the-hash-level-2/ch3-mentalist-rule.png)

That generated a ~966,000-word list, which cracked the hash:

![town name cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch3-cities-crack-REDACTED.png)

**Lesson:** a generic rule set covers common mutations; a *named* mutation like "freak" (leetspeak) is specific enough that it's faster to build it explicitly than to hope a generic rule matches it.

## Challenge 4: my own name (SHA1, case mutation)

**Source:** my own name. **Mutation:** case — random upper/lowercase per character.

The challenge description was styled as a short social-media exchange between a "David Guettapan" and a "Hacker" account, where David mentions he loves an Eminem song and the hacker tells him to use case mutation.

![the in-challenge social post giving the name and mutation as a clue](/images/posts/crack-the-hash-level-2/ch4-clue-post.png)

I built a small wordlist by hand from everything named in the exchange: `David Guettapan` and `David` and `Guettapan` on their own (the full name and its two parts, since case mutation could land on either), `DavidGuettapan` with no space (people often drop the space when it's used as a password), and the two other names mentioned in the clue, `Hacker` and `Eminem` — plus `h4ck`, in case the account name itself had already been leetspeak-mutated in-story. Seven words total, saved as `tas4.txt`:

![a short hand-built wordlist of name variants and clue words](/images/posts/crack-the-hash-level-2/ch4-wordlist-candidates.png)

```bash
john hash.txt --format=Raw-SHA1 --wordlist=/home/manareid/tas4.txt --rules=All --fork=7
```

`--fork=7` splits the cracking work across 7 CPU cores instead of one. With only seven base words this run finishes almost instantly either way, but it's a habit worth having: `--rules=All` multiplies every base word into many mutated candidates, and on a bigger wordlist that multiplication is exactly where multiple cores actually save real time.

![cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch4-crack-REDACTED.png)

**Lesson:** when the challenge itself is the clue (not a generic leaked list), the wordlist is tiny — a handful of words pulled straight from the description, with rules doing the rest.

## Challenge 5: song lyrics (MD5, order mutation)

**Source:** lyrics from a specific artist (Adele). **Mutation:** order — the plaintext is reversed before hashing.

I started with `lyricpass`, an older tool built for exactly this kind of challenge. It scrapes lyrics.com for an artist's full catalogue:

```bash
sudo python3 lyricpass.py -a "Adele"
```

![lyricpass finding the artist but failing to pull lyrics for any song](/images/posts/crack-the-hash-level-2/ch5-lyricpass-fail.png)

Every song came back "no lyrics found" — lyrics.com had changed its page structure since the tool was written, which broke its scraper completely. The run finished, but the output files it's supposed to produce never actually got created:

![trying to read the output files lyricpass claimed to save — they don't exist](/images/posts/crack-the-hash-level-2/ch5-lyricpass-nofile.png)

Rather than patch an old scraper, I switched to `lyricsgenius`, which uses Genius's **official API** instead of scraping a page:

1. Create a free account on genius.com.
2. Go to `genius.com/api-clients` and register a new API client.
3. Copy the client access token it gives you.
4. Use `lyricsgenius` with that token to pull every song by the artist.

```bash
python3 -m lyricsgenius artist "Adele" --max-songs 400 --format txt --save
```

`lyricsgenius` saves one line per line break in the song, which means almost every real lyric line is followed by a blank line in the text file. Left in, each of those blank lines becomes its own "word" in the wordlist — thousands of empty candidates that can never match anything and just waste time, so I stripped them before using the file:

```bash
cat "saved_artist_lyrics_adele_124_songs.txt" | grep -v '^$' > lyrics_clean.txt
wc -l lyrics_clean.txt
```

A plain wordlist run found nothing. I first guessed the mutation might be named like a numbered John rule set and tried `--rules=5` — that's not a real option here, John rejected it outright ("No '5' mode rules found"). The actual mutation is a straight character-by-character reversal of the line, and that specific transformation only lives inside John's big general-purpose rule set, `--rules=All`, so that's what actually found it:

```bash
john hash.txt --format=Raw-MD5 --wordlist=lyrics_clean.txt --rules=All
```

![cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch5-lyrics-crack-REDACTED.png)

**Lesson:** when a tool depends on scraping a page, check whether the source offers an official API instead — an API outlives a page redesign. And: never leave an access token visible in a screenshot or terminal recording you plan to share; treat it like a password and rotate it if it leaks.

## Challenge 6: a phone number (MD5, no mutation)

**Source:** a phone number. No mutation — the hard part here is entirely about generating the right *shape* of wordlist, not transforming it.

The number is 11 digits: a fixed country code plus a 7-digit local number. `ttpassgen` generates both the digit pattern and the fixed prefix in one combined wordlist:

```bash
ttpassgen --rule '[?d]{7:7:*}' phone_numbers_only
ttpassgen --dictlist '1,2' --rule '$0$1' phone
head phone
```

The first command's rule, `[?d]{7:7:*}`, reads as "every string of length 7 to 7 (so exactly 7), where each character is drawn from the digit class (`?d`)" — in other words, every possible 7-digit number from `0000000` to `9999999`, which is exactly the shape of the local part of the number. That alone isn't the full number yet, so the second command stitches the country code onto the front of each of those: `--dictlist '1,2'` loads two small reference lists (the country-code candidates and the 7-digit list just generated), and the rule `$0$1` means "take entry 0, then append entry 1 right after it" — prefix, then digits, concatenated with nothing in between, which is how the full number is actually written.

![generating the combined prefix+digits wordlist](/images/posts/crack-the-hash-level-2/ch6-phone-gen.png)

```bash
john hash.txt --format=Raw-MD5 --wordlist=phone
```

![cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch6-phone-crack-REDACTED.png)

**Lesson:** not every challenge needs a cleverer attack — some just need a wordlist generator that can produce ten million candidates in the right format faster than you could ever type them.

## Challenge 7: rockyou (SHA3-512, no mutation)

**Source:** a password from the rockyou leak, no mutation.

```bash
john hash.txt --format=Raw-SHA3 --wordlist=/usr/share/wordlists/passwords/rockyou.txt
```

One thing that confused me for a second here: the challenge calls the algorithm "SHA3-512", but the flag I actually pass John is `--format=Raw-SHA3` with no "512" anywhere in it. Those aren't two different things — `Raw-SHA3` is just John's internal name for the format, while "SHA3-512" is the specific variant name (SHA-3 producing a 512-bit digest, as opposed to SHA3-256 or SHA3-384). John doesn't need the variant spelled out in the command because it can tell which one it's dealing with just from the hash itself — the length and structure of the hash string are different for each digest size, so it auto-detects the right variant and runs it correctly without me having to specify it.

![cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch7-rockyou-sha3-crack-REDACTED.png)

**Lesson:** the "scariest looking" hash (512-bit SHA3) was one of the simplest challenges — the algorithm's bit-length says nothing about how hard the plaintext is to find.

## Challenge 8: a scraped webpage (blake2, repetition mutation)

**Source:** text scraped directly from a specific page. **Mutation:** repetition — the plaintext repeats a short word several times.

```bash
cewl -d 2 -w task8.txt http://<lab-host>/rtfm.re/en/sponsors/index.html
```

![CeWL scraping the page into a wordlist](/images/posts/crack-the-hash-level-2/ch8-cewl.png)

```bash
john hash.txt --wordlist=~/task8.txt --rules=All --format=Raw-Blake2
```

![cracked, password line hidden](/images/posts/crack-the-hash-level-2/ch8-blake2-crack-REDACTED.png)

**Lesson:** when the challenge description points you at a specific URL, that's not flavour text — the wordlist genuinely has to come from that exact page's content.

## Challenge 9: rockyou (SHA512-crypt, no mutation)

**Source:** another rockyou password, this time hashed with a deliberately slow algorithm.

```bash
john hash.txt --wordlist=/usr/share/wordlists/passwords/rockyou.txt
```

John auto-detects the format from the hash string here (`sha512crypt, crypt(3) $6$`), and reports a cost/iteration count — the hash was designed to be computationally expensive per guess:

![cracked, password line hidden, cost/iteration count visible](/images/posts/crack-the-hash-level-2/ch9-sha512crypt-crack-REDACTED.png)

That cost/iteration count is the whole reason this challenge takes noticeably longer than challenge 7, even though both are cracked from the exact same rockyou wordlist. `sha512crypt` doesn't just hash the password once — it runs the hash function thousands of times in a loop (the iteration count, also called the work factor), so every single guess John tries costs thousands of times more computation than one Raw-SHA3 guess did. It also embeds a random **salt** into each hash, unique per password, so the same plaintext never produces the same hash twice. That salt is specifically what makes a precomputed table of hash→password pairs (a rainbow table) useless here — an attacker can't look up the answer from a table built in advance, because the table would have to be rebuilt from scratch for every possible salt value. Between the two, salting and the iteration count are exactly what a real system should do differently from challenge 7's bare, unsalted, single-pass hash.

**Lesson:** the speed difference between this and challenge 7 (a few seconds vs. instant) is the entire point of using a slow hash for real password storage — it's the same wordlist, the same attacker, just a deliberately expensive algorithm.

## What the room is really testing

None of these nine needed a novel attack. Every one of them came down to the same two questions: **what does the base wordlist need to contain, and what transformation turns it into the plaintext?** Once those two things are right, John (or any cracker) does the rest. The variety in this room is in the wordlist-building step, not in the cracking step — which is exactly where most real-world password attacks live too.
