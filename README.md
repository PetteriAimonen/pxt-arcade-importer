# Image importer for MakeCode Arcade

This project is a browser extension for easily importing images
to MakeCode Arcade projects.

![](screenshots/pxt-arcade-importer-screencast.gif)

# Usage

Install the browser extension. I have mostly tested in Chrome,
but it may work in other browsers that are compatible with
WebExtension standard.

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

# Acknowledgements

The image encoding code is based on [pxt-arcade-asset-tool](https://github.com/riknoll/pxt-arcade-asset-tool) by Richard Knoll.

I have converted it from TypeScript to JavaScript and made it into a webextension.
