# Image importer for MakeCode Arcade

This project is a browser extension for easily importing images
to MakeCode Arcade projects.

![](screenshots/pxt-arcade-importer-screencast.gif)

# Installation

The web extension is available in Chrome and Firefox webstores:

* [**Download for Google Chrome**](https://chromewebstore.google.com/detail/image-importer-for-makeco/hmcmciagalohnkhmapanhkfbglmdbbgf)
* [**Download for Firefox**](https://addons.mozilla.org/en-US/firefox/addon/pxt-arcade-importer/)

The packages may also work in other browsers that are based on the same code (Edge etc.), but I haven't tested that.

You can also find .zips in the GitHub release page, but they are unsigned.
If you want to modify the code yourself, you can use *"Load unpacked extension"* or *"Load Temporary Add-on"* features in your browser for testing.

# Usage

Find the extension on browser toolbar and click it to open the
sidebar.

Either open a `.png` image file, drag it to the sidebar or paste
it to the box. The preview will load.

You can then select whether you want to import it as a whole image, tiles
or as a sprite animation.

Make sure the MakeCode editor is open on the active tab.
Import happens when you click the preview image or import button.
The graphics will be imported as a new asset into your project gallery.

If the image editor is already open, you can also use *"Paste into editor"*
to combine it with the existing image.

You can import tiles even if the tilemap editor is already open, this
makes it very quick to load new tiles in middle of editing a tilemap.

# Where to find graphics

The [**itch.io 16x16 category**](https://itch.io/game-assets/tag-16x16) is a good source for tilemaps and other assets. MakeCode Arcade natively only supports 16x16 tiles, but sprites and background images can be any size.

In particular, the [free to download Mini World Sprites](https://merchant-shade.itch.io/16x16-mini-world-sprites) is worth a look.

# Known issues

MakeCode Arcade only supports 16 colors in a fixed palette.
The colors are currently mapped to the closest matching one, which works for most pixel art but may sometimes give a bad result.
You can try changing the color palette in the import, as it will give different results.
The selected palette can be different than what you use in MakeCode, it will just change how the colors map.

Automatic detection of animation sheet size doesn't always work.
It expects the sprites to be on regular grid separated by transparent space.
You can manually change the grid size if needed.

# Acknowledgements

The image encoding code is based on [pxt-arcade-asset-tool](https://github.com/riknoll/pxt-arcade-asset-tool) by Richard Knoll.

I have converted it from TypeScript to JavaScript and made it into a webextension.
