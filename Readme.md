# alfred-emoji

An [Alfred workflow][alfred] that makes it easy to search for emoji and copy
them to the clipboard 🤘.

This is a fork of [jsumners/alfred-emoji][original] that finds the same emoji
but answers in about 5 ms instead of 100. The original loads its whole emoji
list with JavaScript on every key press. Here a small program written in
[Blood][blood] has the list built in.

![screenshot](images/screenshot.png)

> ## Note About Available Emoji
>
> The workflow is built against the latest available macOS within the GitHub
> continuous integration infrastructure. This means some emoji may be missing
> until the GitHub infrastructure is updated. It also means that some emoji
> may be present in the workflow that do not exist on your system if your
> system is running an earlier version of macOS.
>
> If this is not desired, follow the instructions below for generating the
> workflow on your own system.

## Installing the Workflow

[Download the provided Alfred workflow][releases].

Notice: The program in this workflow needs a Mac with Apple silicon and macOS
15 or later. On other Macs, use the [original][original].

## Usage

```
emoji [query]
```

Press <kbd>return</kbd> (↵): **Copy the symbol** of the selected emoji (e.g. 🤣) to
your clipboard.

Press <kbd>alt</kbd>+<kbd>return</kbd> (⌥↵): **Copy the code** of the selected emoji)
(e.g. `:rofl:`) to your clipboard.

Press <kbd>ctrl</kbd>+<kbd>return</kbd> (⌃↵): **Copy the codepoint** **of** the selected emoji)
(e.g. `U+1F923`) to your clipboard.

Press <kbd>shift</kbd>+<kbd>return</kbd> (⇧↵): **Copy the default symbol** of the selected emoji)
(e.g. 🤣) to your clipboard without skin tone modifier.

Press <kbd>cmd</kbd>+<kbd>return</kbd> (⌘↵): **Paste the symbol** of the selected
emoji (e.g. 🤣) directly to your frontmost application.

### Set skin tone

To change the emoji skin tone for supported emoji set the `skin_tone` environment variable in Alfred:

![screenshot skin tone settings](images/screenshot-skin-tone-setting.png)

Options:
- No value => 👍
- `0` => 👍🏻
- `1` => 👍🏼
- `2` => 👍🏽
- `3` => 👍🏾
- `4` => 👍🏿
- `random` => 👍🏻 | 👍🏼 | 👍🏽 | 👍🏾 | 👍🏿

After setting skin tone you can still quickly copy the default emoji with the <kbd>shift</kbd> modifier.

## Automatic Updates

This workflow will automatically check for updates at most once per day. If a
new release is found, it automatically downloads and installs the latest
version of the workflow. All downloads come directly from official [GitHub
releases][releases].

## Optional Hotkey and Snippet Triggers

Trigger the workflow with either a custom hotkey or a custom snippet.

## Building the Workflow

1. Clone this repository
2. `npm install`
3. `npm run build`

Note: Node.js >= 20 and [Blood][blood] 0.0.23 are required. They are only for
building: the workflow itself doesn't need them.

## Testing

Note: Node.js >= 22.12 is required.

* `npm test` compares the program with the original JavaScript, which is in
  `test/original`. It takes less than a minute.
* `npm run test-all` also searches every piece of every keyword: about 200,000
  more queries, in two minutes.
* `ORIGINAL=/path/to/emoji.js npm test` compares with the `emoji.js` of an
  installed workflow instead. It must have the same emoji data.
* `test/bench.py ORIGINAL_WORKFLOW_FOLDER output` compares the speed, after
  `npm run build`.

## Loading the Workflow into Alfred

1. `npm run load`

## Inspiration

This is based on the original work by [Carlos Galdino][carlos]. His project
seems to be unmaintained (some emoji don't copy and some newer are missing).
Whereas his project is based on the Ruby language, James Sumners' is based on
JavaScript, and this fork on Blood.

## Other

* [Associated Alfred Forum Post][alfredforum]
* [Emoji Keyword Library][emojilib]

## License

[MIT License](http://jsumners.mit-license.org/)

[alfred]: https://alfredapp.com/
[carlos]: https://github.com/carlosgaldino/alfred-emoji-workflow/
[blood]: https://github.com/anomalyco/blood
[original]: https://github.com/jsumners/alfred-emoji
[releases]: https://github.com/diegobit/alfred-emoji/releases
[alfredforum]: https://www.alfredforum.com/topic/11126-alfred-emoji-search-emojis-by-name-or-keyword/
[emojilib]: https://github.com/muan/emojilib
