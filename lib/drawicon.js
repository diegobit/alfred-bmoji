/* global ObjC, $ */
/* eslint-disable no-unused-vars */
// Runs in osascript. Draws the icon of an emoji that has no single picture in the font: couples,
// which are two pictures, mirror images of another emoji, and plain symbols, in a grey that shows on
// light and dark themes. argv: the emoji, the size in pixels, the path of the PNG.
function run ([symbol, size, path]) {
  ObjC.import('AppKit')
  size = Number(size)
  const bitmap = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
    null, size, size, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0
  )
  $.NSGraphicsContext.setCurrentContext($.NSGraphicsContext.graphicsContextWithBitmapImageRep(bitmap))
  const text = $(symbol)
  const attributes = $({
    NSFont: $.NSFont.fontWithNameSize('Apple Color Emoji', size * 0.8),
    NSColor: $.NSColor.colorWithDeviceWhiteAlpha(0.55, 1)
  })
  const { width, height } = text.sizeWithAttributes(attributes)
  text.drawAtPointWithAttributes($.NSMakePoint((size - width) / 2, (size - height) / 2), attributes)
  const png = bitmap.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $({}))
  if (!png.writeToFileAtomically(path, true)) throw Error('cannot write ' + path)
}
