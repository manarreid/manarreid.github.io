---
author: Manar Eid
pubDatetime: 2026-12-10T12:00:00Z
title: "CAT Reloaded recruitment CTF: three write-ups"
draft: true
tags:
  - writeup
  - ctf
description: "Three small challenges from a recruitment CTF — a hidden Base64 decoder, a zip bomb of nested archives, and a file disguised by its extension."
---

> This was a one-time recruitment CTF (CAT Reloaded, Cyber Security circle). Flags are included because the round is closed and this is published after the application period ended — publish only once that's actually true for you.

All three challenges came as password-protected `.rar` archives.

## Challenge 1: "What to say"

**Goal:** find the flag, format `CATF{}`.
**Files:** `Challenge.py`, `Description.txt`.

I listed the archive contents first, without extracting, to see what I was dealing with:

```bash
unrar lb -pk1r1too "What to say.rar" | head -40
```

![unrar listing the archive: Challenge.py, Description.txt, and the folder itself](/images/posts/cat-reloaded-recruitment-ctf/ch1-list.png)

Then extracted it into its own folder, so the two files wouldn't land loose in my downloads next to everything else:

```bash
unrar x -pk1r1too "What to say.rar" what/
```

![unrar extracting Challenge.py and Description.txt into the what/ folder](/images/posts/cat-reloaded-recruitment-ctf/ch1-extract.png)

and read the description, which gave the flag format and a hint that the Python file was the way in:

```bash
cat Description.txt
```

![Description.txt: "Can you tell Python to reveal the flag?" and the CATF{<plaintext>} format](/images/posts/cat-reloaded-recruitment-ctf/ch1-description.png)

### Analysis

`cat Challenge.py` showed a hand-written `base64(s: str) -> bytes` function — it manually walks the Base64 alphabet and reassembles the bits itself instead of calling a library — with a flag-like string assigned to a variable at the bottom. The script never calls the function on that string, so running the file directly (`python3 Challenge.py`) just defines things and prints nothing.

![Challenge.py: a manual Base64 decoder function and an encoded Flag variable at the bottom](/images/posts/cat-reloaded-recruitment-ctf/ch1-script.png)

### Solving it

Rather than edit the file to add a line that calls the function, I loaded it straight into an interactive Python session, which runs the whole file and leaves its function and `Flag` variable sitting in memory afterwards, ready to use:

```bash
python3
>>> exec(open("Challenge.py").read())
```

![loading Challenge.py into a live interactive session with exec(open(...).read())](/images/posts/cat-reloaded-recruitment-ctf/ch1-python-load.png)

Then I called the function on the encoded flag. My first attempt threw a `NameError` on the string itself — I'd typed it without quotes, so Python tried to look it up as the name of an existing variable instead of reading it as text, and obviously no variable named `Q0FUR...` existed. Wrapping it in quotes the second time around made it an actual string argument, and the function returned the real flag:

```bash
>>> base64(Q0FUR...)          # NameError: name 'Q0FUR...' is not defined
>>> base64('Q0FURntTMF95MHVfYWxyMzRkeV9yM3Zyc2luZw==')
```

![first call raises a NameError from the missing quotes, the quoted call returns the decoded flag](/images/posts/cat-reloaded-recruitment-ctf/ch1-solve.png)

**Flag:** `CATF{S0_y0u_alr34dy_r3v3rsing}`

---

## Challenge 2: "Annual unzipping a million files"

**Goal:** find the flag, format `CATF{}`.
**Files:** `flag.zip`, `description.txt`.

Same first step — list, then extract and read the description, which pointed at the zip file:

```bash
unrar lb -pk1r1too "annual unzipping-a-million-files challenge.rar"
unrar x -pk1r1too "annual unzipping-a-million-files challenge.rar"
cat description.txt
```

I tried unzipping the obvious way:

```bash
unzip flag.zip
```

That produced a file named `999.zip` — a zip inside the zip. I tried unzipping that one too and got `998.zip`, and realized this was going to keep going: the zips were nested inside each other, and unzipping them one by one by hand would take far too long (hence the challenge's name).

So I cleaned up the two I'd already unzipped by hand and automated the rest with a loop: keep unzipping every `.zip` file in the folder and deleting it once it's been extracted, and repeat that whole pass until no `.zip` files are left (because each one just unzips into another one).

```bash
rm 999.zip 998.zip
while ls *.zip >/dev/null 2>&1; do for f in *.zip; do unzip -oq "$f" && rm -f "$f"; done; done
```

My first attempt at typing that one-liner directly into the shell got a `zsh: parse error near 'done'` — I'd written the `for` loop's `done` right up against the next statement with no `;` separating it from the outer `while`'s own `do`/`done`, so the shell couldn't tell where one loop ended and the other began. Spacing the semicolons out correctly (`done; done` instead of `donedone`-adjacent tokens) fixed it, and the loop ran to completion on its own, chewing through however many thousand nested zips there were until only `flag.txt` was left in the folder:

```bash
cat flag.txt
```

![the first attempt hits a zsh parse error, the corrected loop runs to completion, ls shows only flag.txt left, and cat prints the flag](/images/posts/cat-reloaded-recruitment-ctf/ch2-solve.png)

**Flag:** `CATF{It_t4k3s_f0r3ver_t0_d0_1t_M4nually_tHis_t1mE}`

**What I'd do differently:** the loop works, but on a much deeper nesting it's slow because it re-lists the directory every iteration. A recursive one-liner with `find` would scale better — worth trying next time.

---

## Challenge 3: "File"

**Goal:** find the flag, format `CATF{}`.
**Files:** `flag.txt`, `description.txt`.

List, extract, read the description:

```bash
unrar lb -pk1r1too "File.rar"
unrar x -pk1r1too "File.rar"
cat description.txt
```

```
Text files can have some MAGIC in them

Flag format: CATF{<plaintext>}
```

![description.txt: "Text files can have some MAGIC in them" and the CATF{<plaintext>} format](/images/posts/cat-reloaded-recruitment-ctf/ch3-description.png)

That word "MAGIC" is doing a lot of work — it's a direct pointer at a file's *magic bytes*, the first few bytes of a file that identify its real type regardless of what its name or extension claims. `cat flag.txt` printed unreadable binary output, which was the first sign something was off: a real `.txt` file should just be readable text. So instead of trusting the extension, I checked what the file actually was:

```bash
file flag.txt && xxd -l 16 flag.txt
```

![file and xxd identifying flag.txt as a zip archive (PK.. magic bytes) despite the .txt extension](/images/posts/cat-reloaded-recruitment-ctf/ch3-identify-zip.png)

`file` read the magic bytes and reported it as zip archive data, and `xxd` showed why: the first two bytes are `50 4b` — `PK`, the universal signature for the zip format (named after Phil Katz, PKZIP's author). So despite the `.txt` name, this was a zip file:

```bash
unzip flag.txt
```

![unzip inflating not_again.txt from the renamed zip, ls -la showing the new file](/images/posts/cat-reloaded-recruitment-ctf/ch3-unzip.png)

That produced `not_again.txt` — a name that's basically the challenge winking at you that the trick isn't over. Same check again:

```bash
file not_again.txt && xxd -l 16 not_again.txt
```

![file and xxd identifying not_again.txt as JPEG image data from its ffd8 ffe0 magic bytes](/images/posts/cat-reloaded-recruitment-ctf/ch3-identify-image.png)

This time the magic bytes were `ff d8 ff e0` — the JPEG signature. It was an image, not text. Rather than rename the file in place, I made a copy with the correct `.jpg` extension and opened that, so the original `not_again.txt` stayed untouched as evidence of what I'd actually been given:

```bash
cp not_again.txt flag.jpg
xdg-open flag.jpg
```

![the opened image — a screenshot from a video game with the flag overlaid as on-screen text](/images/posts/cat-reloaded-recruitment-ctf/ch3-flag.png)

**Flag:** `CATF{Y0u_r3allY_Kn0w_Th3_m4Gic_Wh3n_you_s3E_1t}`

## What these three had in common

None of them needed a specialized tool. Each one needed the same habit: **don't trust a file's name or extension — check what it actually is** (`file`, `xxd`), and when a tool's obvious usage doesn't work, think about what's actually happening before reaching for a bigger hammer (reading a script into a live interpreter instead of editing it; automating a repetitive unzip instead of doing it fifty times by hand).
