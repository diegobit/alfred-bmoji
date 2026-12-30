'use strict'

// Based on https://stackoverflow.com/a/43808972/7979

const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const fontkit = require('fontkit')
const emojiData = require('unicode-emoji-json')
const emojiComponents = require('unicode-emoji-json/data-emoji-components')
const orderedEmoji = require('unicode-emoji-json/data-ordered-emoji')
const addSkinTone = require('./skintone')

// compatability layer:
const modifiers = [
  emojiComponents.light_skin_tone,
  emojiComponents.medium_light_skin_tone,
  emojiComponents.medium_skin_tone,
  emojiComponents.medium_dark_skin_tone,
  emojiComponents.dark_skin_tone
]
const font = fontkit.openSync('/System/Library/Fonts/Apple Color Emoji.ttc').fonts[0]

const saveIcon = (char, name) => {
  const file = `${process.env.PWD}/${name}.png`
  const { glyphs } = font.layout(char)
  const image = glyphs.length === 1 && glyphs[0].getImageForSize(64)
  // The font says that some pictures are the mirror image of another one: those have no PNG.
  if (image?.type === 'png ') {
    fs.writeFileSync(file, image.data)
  } else {
    execFileSync('osascript', ['-l', 'JavaScript', path.join(__dirname, 'drawicon.js'), char, '64', file])
  }
}

orderedEmoji.forEach((char) => {
  const emoji = emojiData[char]
  try {
    saveIcon(char, emoji.slug)

    if (emoji.skin_tone_support) {
      modifiers.forEach((modifier, index) => {
        saveIcon(addSkinTone(char, modifier), `${emoji.slug}_${index}`)
      })
    }
  } catch (e) {
    console.error('Could not generate icon for "%s": %s', emoji ? emoji.name : char, e.message)
  }
})
