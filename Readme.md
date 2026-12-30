# alfred-bmoji 🩸

**A rewrite in [Blood][blood] of [alfred-emoji][original] by [James
Sumners][jsumners].** Searches emoji in English and Italian with relevance
ranking, about 20 times faster than the original.

It is an [Alfred workflow][alfred] to search for emoji by name or keyword and
copy or paste them. The name is **b**lood + e**moji**.

![Searching for "monkey" in Alfred](images/screenshot.png)

## Search

Compared to the original:

* **English and Italian:** combines [emojilib][emojilib] with official Unicode
  CLDR annotations in both languages (e.g. `gatto`, `cuore rosso`, `boh`,
  `auguri`, `pollice in su`, `red heart`).
* **Relevance ranking:** exact matches come before prefixes, prefixes before
  substrings, and multi-word queries put emoji matching all words first (so
  `red heart` puts ❤️ first instead of `tired` or `bored`).
* **Flexible matching:** ignores case and accents (`felicita` finds `felicità`,
  `caffe` finds `caffè`, `daccordo` finds `d’accordo`) and handles singular and
  plural forms in both English and Italian (`gatti`/`gatto`, `cani`/`cane`,
  `hearts`/`heart`, `children`/`child`).
* **Smart learning:** remembers your most-used emoji and `query → emoji` picks
  locally in `$alfred_workflow_data/usage.tsv` to break ties within the same
  match tier and surface favorites on an empty query, without ever letting a
  weaker match outrank an exact one.

## Speed

Alfred starts the search again as you type. The original then runs JavaScript
that loads an 843 KB file each time. Here a 1.1 MB program has the bilingual
index built in, with nothing to load or parse.

| Search | Original | alfred-bmoji |
| --- | ---: | ---: |
| nothing typed yet (every emoji) | 111.4 ms | 6.0 ms |
| `a` | 113.2 ms | 5.9 ms |
| `heart` | 103.5 ms | 5.4 ms |
| `red heart` | 106.5 ms | 5.8 ms |
| `cuore rosso` | 95.9 ms | 4.8 ms |
| no results | 98.5 ms | 4.7 ms |

These are medians of 100 alternating runs on an M4 Max, including the shell
that starts the search but not the time Alfred takes to draw the list.

## Install

You need a Mac with Apple silicon, macOS 15 or later, and Alfred with the
Powerpack. On an Intel Mac, use the [original][original].

Download `alfred-bmoji.alfredworkflow` from the [latest release][releases] and
open it in Alfred, or [build it yourself](#build). It can be installed next to
the original, though both start with the keyword `emoji`: change one of them in
Alfred.

## Use

Type `emoji` and a name or keyword in English or Italian, such as `emoji monkey`
or `emoji cuore rosso`. Then press:

| Keys | What happens | Example |
| --- | --- | --- |
| <kbd>↵</kbd> | Pastes the emoji into the app in front | 👍🏽 |
| <kbd>⌘</kbd> <kbd>↵</kbd> | Copies the emoji to the clipboard | 👍🏽 |
| <kbd>⇧</kbd> <kbd>↵</kbd> | Pastes the emoji without a skin tone | 👍 |
| <kbd>⌥</kbd> <kbd>↵</kbd> | Pastes its code | `:thumbs_up:` |
| <kbd>⌃</kbd> <kbd>↵</kbd> | Pastes its code point | `U+1F44D` |

You can also give the workflow a hotkey or a snippet trigger in Alfred.

### Skin tone

Choose **Skin Tone** in the workflow's configuration in Alfred. It sets the
`skin_tone` variable:

| Value | Result |
| --- | --- |
| empty | 👍 |
| `0` | 👍🏻 |
| `1` | 👍🏼 |
| `2` | 👍🏽 |
| `3` | 👍🏾 |
| `4` | 👍🏿 |
| `random` | 👍, 👍🏼, 👍🏽, 👍🏾 or 👍🏿 |

`random` never gives 👍🏻. That is how the original works, and this version keeps
the same results.

### Updates

After you choose an emoji, at most once a day, the workflow looks for a new
[release][releases] of this repository, then downloads it and opens it in
Alfred. If there is no release or no network, it does nothing. To turn updates
off, remove the "Auto Update" object from the workflow in Alfred.

## Emoji

The workflow has all 1,914 emoji up to **Emoji 17**, plus their skin tones. The
nine emoji of Emoji 18, released in September 2026, are not in it yet: macOS
27.3 can't draw them, and the packages below don't have them.

The list isn't written by hand. The build takes the emoji from
[unicode-emoji-json][unicodeemoji], keywords from [emojilib][emojilib] and
Unicode CLDR (`cldr-annotations-full` and `cldr-annotations-derived-full`) in
English and Italian, and icons from the emoji font of your Mac, then compiles
the search index into the program. To get new emoji, update the packages and
build again on a macOS that has them.

Two other things are fixed compared to the original:

* **Skin tones:** 22 emoji, such as couples and people facing right, no longer
  fall apart into several symbols when you set a skin tone. Another 17, such as
  ☝️, now use the official sequence.
* **Icons:** ♀️, ♂️, ⚕️ and people facing right have an icon, and couples show
  both people.

A couple always gets the same skin tone for both people. The 380 mixed
combinations are left out on purpose: they would crowd the list.

## Build

You need Node.js 20 or later and [Blood][blood] 0.0.23. The finished workflow
needs neither.

```sh
git clone https://github.com/diegobit/alfred-bmoji
cd alfred-bmoji
npm install
npm run load
```

`npm run load` builds `alfred-bmoji.alfredworkflow` and opens it in Alfred. To
build it without opening it, use `npm run build`.

If you run the workflow on an older macOS than the one that built it, some emoji
in the list may not show in your apps.

## Test

Tests need Node.js 22.12 or later.

| Command | What it does |
| --- | --- |
| `npm test` | Runs Blood unit tests, 130+ EN/IT search and ranking checks, skin tone/format checks, and updater tests |
| `npm run lint-ci` | Runs StandardJS lint |
| `test/bench.py ORIGINAL_WORKFLOW_FOLDER output` | Compares the speed, after `npm run build` |

## Credits

[James Sumners][jsumners] wrote [alfred-emoji][original], which this repository is a
fork of. Its inspiration was [Carlos Galdino's workflow][carlos] in Ruby. The keywords come from
[emojilib][emojilib] and Unicode CLDR. The original also has a [thread on the Alfred
forum][alfredforum].

## License

[MIT License](http://jsumners.mit-license.org/)

[alfred]: https://alfredapp.com/
[carlos]: https://github.com/carlosgaldino/alfred-emoji-workflow/
[blood]: https://github.com/anomalyco/blood
[original]: https://github.com/jsumners/alfred-emoji
[jsumners]: https://github.com/jsumners
[releases]: https://github.com/diegobit/alfred-bmoji/releases
[alfredforum]: https://www.alfredforum.com/topic/11126-alfred-emoji-search-emojis-by-name-or-keyword/
[emojilib]: https://github.com/muan/emojilib
[unicodeemoji]: https://github.com/muan/unicode-emoji-json
