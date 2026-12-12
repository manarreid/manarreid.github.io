---
author: Manar Eid
pubDatetime: 2026-12-20T12:00:00Z
title: "Crack the Hash Level 2: what I learned"
slug: crack-the-hash-level-2
draft: true
tags:
  - writeup
  - tryhackme
  - cryptography
description: "How I identified and cracked several hash types, and what the room taught me about hashing."
---

> Platform: TryHackMe · Difficulty: easy · Time: about 1 hour
> I don't publish flags or answers. This post explains the method.

## What this room is about

Two or three sentences: what skill the room teaches and why it matters in real security work.

## Tools I used

- `hashid` or `hash-identifier`: guess the hash type from its length and format.
- `hashcat` / `john`: crack the hash with a wordlist.

## Walkthrough

### 1. Identify the hash

What does the hash look like (length, characters, prefix)? Which types could it be, and why?

```bash
hashid '<hash>'
```

### 2. Crack it

Which mode, which wordlist, and why that choice?

```bash
hashcat -m <mode> hash.txt /usr/share/wordlists/rockyou.txt
```

### 3. Slow hashes

Why do some hashes (bcrypt, for example) take much longer than others (MD5)?

## What went wrong

The wrong guess, the error, and how I found the problem. This part is the most useful to readers.

## What I learned

- One idea per bullet, in your own words.
- One thing to practise next.

## Further reading

- Link to the official documentation or a good article.
