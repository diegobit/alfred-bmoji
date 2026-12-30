# alfred-bmoji 🩸

**A rewrite in [Blood][blood] of [alfred-emoji][original] by [James
Sumners][jsumners].** It finds the same emoji in the same order, about 20 times
faster.

It is an [Alfred workflow][alfred] to search for emoji by name or keyword and
copy or paste them. The name is **b**lood + e**moji**.

![Searching for "monkey" in Alfred](images/screenshot.png)

## Speed

Alfred starts the search again as you type. The original then runs JavaScript
that loads an 843 KB file each time. Here a 700 KB program has the emoji built
in, with nothing to load or parse.

| Search | Original | alfred-bmoji |
| --- | ---: | ---: |
| nothing typed yet (every emoji) | 100 ms | 4.9 ms |
| `a` | 100 ms | 5.1 ms |
| `heart` | 92 ms | 4.4 ms |
| no results | 93 ms | 4.3 ms |

These are medians of 100 runs on an M4 Max, including the shell that starts the
search but not the time Alfred takes to draw the list.

## Install

You need a Mac with Apple silicon, macOS 15 or later, and Alfred with the
Powerpack. On an Intel Mac, use the [original][original].

There is no [release][releases] yet, so for now [build the workflow](#build)
yourself. It can be installed next to the original, but both use the keyword
`emoji`: change one of them in Alfred.

## Use

Type `emoji` and a name or keyword, such as `emoji monkey`. Then press:

| Keys | What happens | Example |
| --- | --- | --- |
| <kbd>↵</kbd> | Copies the emoji | 👍🏽 |
| <kbd>⌘</kbd> <kbd>↵</kbd> | Pastes the emoji into the app in front | 👍🏽 |
| <kbd>⇧</kbd> <kbd>↵</kbd> | Copies the emoji without a skin tone | 👍 |
| <kbd>⌥</kbd> <kbd>↵</kbd> | Copies its code | `:thumbs_up:` |
| <kbd>⌃</kbd> <kbd>↵</kbd> | Copies its code point | `U+1F44D` |

You can also give the workflow a hotkey or a snippet trigger in Alfred. When
you start it from a snippet, <kbd>↵</kbd> pastes the emoji.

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
[unicode-emoji-json][unicodeemoji], the keywords from [emojilib][emojilib] and
the icons from the emoji font of your Mac, then puts the emoji and keywords into
the program. To get new emoji, update the two packages and build again on a
macOS that has them.

Two things are better than in the original:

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

The original JavaScript is in `test/original`, and the tests check that both
versions write the same results, byte for byte, apart from the corrected skin
tones. They need Node.js 22.12 or later.

| Command | What it does |
| --- | --- |
| `npm test` | Compares about 50,000 searches, in half a minute |
| `npm run test-all` | Compares about 220,000, with every piece of every keyword, in two minutes |
| `test/bench.py ORIGINAL_WORKFLOW_FOLDER output` | Compares the speed, after `npm run build` |

To compare with the `emoji.js` of an installed workflow, set
`ORIGINAL=/path/to/emoji.js`. It must have the same emoji data.

## Credits

[James Sumners][jsumners] wrote [alfred-emoji][original], which this repository is a
fork of. Its inspiration was [Carlos Galdino's workflow][carlos] in Ruby. The keywords come from
[emojilib][emojilib]. The original also has a [thread on the Alfred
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
