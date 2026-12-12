# The Twelve Days of Cryptmas

<!--
  You're reading the raw file. Good: that's the habit that wins CTFs.
  Rendered pages hide things. Source doesn't.

  KRAMPUS build agent: this README was last written by a process that isn't in
  the process table. Signature field: SOLSTICE.

  Next stop: whatever the crawlers are told to stay away from.
-->

A cryptography puzzle a day from 12 to 23 December 2026, made by [NUCATS](https://nucats.org/), the Newcastle University Computing and Technology Society, as a warm-up for our January CTF.

Santa's gone missing, his workshop AI has locked everyone out, and someone inside keeps sneaking keys to us. Each day's page is sealed until its key goes up on the NUCATS Discord. No experience needed.

## Playing

Open the site, pick a stocking, paste in the day's key. Post flags in `#flags` inside spoiler tags.

## What's in this repo

| Path | What it is |
| --- | --- |
| `index.html` | The fireplace |
| `story.html` | Transmissions received so far |
| `days/` | One page per day, sealed with AES-256-GCM |
| `assets/` | Styles, scripts, drawings of a cat |
| `workshop/` | Nothing. Don't worry about it. |

## Can I just decrypt the days from here?

You're welcome to try. Each day is AES-256-GCM with a random 80-bit key run through 600,000 rounds of PBKDF2, so it's faster to wait for the morning. The puzzles inside are much more fun than the lock on the outside.

## Credits

Puzzles, story, site and drawings by the NUCATS team. See `humans.txt`.
