# Source texts

Plain-text editions of the four primary texts, downloaded unchanged from Project Gutenberg. The Project Gutenberg header and licence in each file have been left intact. The texts themselves are in the public domain.

| File | Text | Gutenberg eBook | Downloaded from |
|---|---|---|---|
| `plato-republic-jowett.txt` | Plato, *The Republic*, tr. Benjamin Jowett | #1497 | https://www.gutenberg.org/cache/epub/1497/pg1497.txt |
| `machiavelli-prince-marriott.txt` | Machiavelli, *The Prince*, tr. W. K. Marriott | #1232 | https://www.gutenberg.org/cache/epub/1232/pg1232.txt |
| `hobbes-leviathan.txt` | Hobbes, *Leviathan* (1651 text, original spelling; the transcriber worked from the Pelican Classics edition) | #3207 | https://www.gutenberg.org/cache/epub/3207/pg3207.txt |
| `locke-second-treatise.txt` | Locke, *Second Treatise of Government* (the transcriber calls it the 1690 text; the reproduced title page is of an eighteenth-century Millar reprint) | #7370 | https://www.gutenberg.org/cache/epub/7370/pg7370.txt |

Downloaded December 2026.

## What these files are for

`tests/quotes.test.ts` checks every quotation in `src/content/companion.ts` against these files. A quotation passes only if its words occur, in order, in the named file. The check ignores case, punctuation and line breaks, and an ellipsis (…) marks an omission.

## What they are not

**These are not the course editions.** The Columbia Contemporary Civilization reader and the editions assigned in the course were not available while the game was being made. A quotation that passes the test is verbatim in the Gutenberg text. It may still differ in wording from the assigned translation (Plato, Machiavelli) or in spelling, punctuation and references from the assigned edition (Hobbes, Locke). Check each one against the course edition before citing it.

The Gutenberg Republic prints no Stephanus numbers. The Stephanus references in `companion.ts` are standard references supplied by the game's editors, not read from this file.
