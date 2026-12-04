import * as images from "./images.js";
import * as palette from "./palette.js";

async function importIntoEditor(tab, createAsset, name, type, width, height, frames) {
    document.getElementById('import-fallback-textbox').value = frames[0];

    if (!tab) {
        document.getElementById('import-fallback').style.display = 'block';
        return;
    }
    else
    {
        document.getElementById('import-fallback').style.display = 'none';
    }
    
    await browser.scripting.executeScript({
        target: { tabId: tab.id },
        args: [createAsset, name, type, width, height, frames],
        world: "MAIN",
        func: async (createAsset, name, type, width, height, frames) => {
            async function smallDelay()
            {
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            async function waitForElement(selector)
            {
                var elem;
                for (let i = 0; i < 5; i++)
                {
                    elem = document.querySelector(selector);
                    if (elem) break;
                    await smallDelay();
                }

                if (!elem)
                {
                    alert("Could not find element '" + selector + "'. Check that MakeCode editor is open.");
                }

                return elem;
            }

            async function clickElement(elementSelector) {
                const target = await waitForElement(elementSelector);
                target.focus();
                target.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window }));
                await smallDelay();
            }

            try {
                var valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
                if (!valueSetter) valueSetter = (obj, val) => { obj.value = val; };

                if (createAsset && type == 'tile' && document.querySelector('.tile-palette'))
                {
                    // New tile can be created without leaving the tilemap editor
                    await clickElement('.tile-palette .image-editor-pivot-option');
                    await clickElement('.tile-canvas-controls .common-carousel-nav li:last-child button')
                    await clickElement('.tile-palette .add-tile-button');

                    // Set tile name
                    var nameBox = await waitForElement('.image-editor:not(.editing-tile) .image-editor-change-name .image-editor-input');
                    nameBox.focus();
                    valueSetter.call(nameBox, String(name));
                    nameBox.dispatchEvent(new Event("change", { bubbles: true }));
                    nameBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                    nameBox.dispatchEvent(new Event("blur", { bubbles: true }));
                }
                else if (createAsset)
                {
                    var close = document.querySelector('.image-editor-close-button');
                    if (close)
                    {
                        close.focus();
                        close.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window }));
                        close.click();
                    }

                    if (!document.querySelector('.assets-menuitem[role="button"]'))
                    {
                        alert("Make sure MakeCode editor is open!");
                        return;
                    }

                    await clickElement('.assets-menuitem[role="button"]'); // Open Assets tab
                    await clickElement('#assetEditor .create-new[role="button"]'); // Create new asset

                    // Set asset type
                    if (type == 'tile')
                    {
                        await clickElement('.asset-editor-create-dialog .asset-editor-create-button .icon.clone');
                    }
                    else if (type == 'anim')
                    {
                        await clickElement('.asset-editor-create-dialog .asset-editor-create-button .icon.video');
                    }
                    else
                    {
                        await clickElement('.asset-editor-create-dialog .asset-editor-create-button .icon.picture');
                    }

                    if (type != 'tile')
                    {
                        // Set image resolution
                        var widthBox = await waitForElement(".image-editor-resize .image-editor-input");
                        var heightBox = await waitForElement(".image-editor-resize .image-editor-input ~ .image-editor-input");

                        widthBox.focus();
                        valueSetter.call(widthBox, String(width));
                        widthBox.dispatchEvent(new Event("input", { bubbles: true }));
                        widthBox.dispatchEvent(new Event("change", { bubbles: true }));
                        widthBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                        widthBox.dispatchEvent(new Event("blur", { bubbles: true }));
                        await smallDelay();

                        heightBox.focus();
                        valueSetter.call(heightBox, String(height));
                        heightBox.dispatchEvent(new Event("input", { bubbles: true }));
                        heightBox.dispatchEvent(new Event("change", { bubbles: true }));
                        heightBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                        heightBox.dispatchEvent(new Event("blur", { bubbles: true }));
                        await smallDelay();
                    }

                    // Set asset name
                    var nameBox = await waitForElement('.image-editor-change-name .image-editor-input');
                    nameBox.focus();
                    valueSetter.call(nameBox, String(name));
                    nameBox.dispatchEvent(new Event("change", { bubbles: true }));
                    nameBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                    nameBox.dispatchEvent(new Event("blur", { bubbles: true }));

                    await smallDelay();
                }

                // Paste graphics
                for (let i = 0; i < frames.length; i++)
                {
                    if (i > 0)
                    {
                        await clickElement('.add-frame-button');
                    }

                    const editorBox = document.querySelector(".image-editor");

                    if (!editorBox)
                    {
                        alert("Make sure image editor is open!");
                        return;
                    }

                    const pasteEvent = new ClipboardEvent("paste", {
                        bubbles: true,
                        cancelable: true,
                        clipboardData: new DataTransfer()
                    });
                    pasteEvent.clipboardData.setData("text/plain", frames[i]);
                    editorBox.dispatchEvent(pasteEvent);

                    await smallDelay();
                }

                if (createAsset)
                {
                    // All done
                    await clickElement('.image-editor:not(.editing-tile) .image-editor-confirm');
                }
            } catch (e) {
                alert(e);
            }
        }
    });
}

var currentImageUrl;
var currentImage;
var currentTiles;
var currentAnimationSheetInfo;
var animationTimeoutID;
var previewFrameCounter = 0;

async function getTabAccess()
{
    try {
        const originPattern = "https://arcade.makecode.com/*";
        const can_access_tab = await browser.permissions.request({ origins: [originPattern] });
        if (!can_access_tab) return null;

        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab?.url) return null;

        const parsedUrl = new URL(tab.url);
        if (!parsedUrl.origin.startsWith("https://arcade.makecode.com")) return null;

        return tab;
    }
    catch (e)
    {
        alert(e);
        return null;
    }
}

function getPalette()
{
    const paletteSelect = document.getElementById('import-palette');
    return palette.PaletteList[paletteSelect.value].parsed.colors;
}

async function importWholeImage(createAsset)
{
    const tab = await getTabAccess();
    const name = document.getElementById('import-name').value;
    const enc = images.encodeImagePart(currentImage, 0, 0, currentImage.width, currentImage.height, getPalette());
    await importIntoEditor(tab, createAsset, name, "img", currentImage.width, currentImage.height, [enc]);
}

async function importCroppedImage(createAsset)
{
    const tab = await getTabAccess();
    const name = document.getElementById('import-name').value;
    const croppreview = document.getElementById('import-crop-preview-img');

    const x0 = Math.floor((-parseInt(croppreview.style.backgroundPositionX) || 0) / 2);
    const y0 = Math.floor((-parseInt(croppreview.style.backgroundPositionY) || 0) / 2);
    const w = (parseInt(croppreview.clientWidth) || 0) / 2;
    const h = (parseInt(croppreview.clientHeight) || 0) / 2;

    const enc = images.encodeImagePart(currentImage, x0, y0, w, h, getPalette());
    await importIntoEditor(tab, createAsset, name, "img", w, h, [enc]);
}

async function importSingleTile(x0, y0)
{
    const tab = await getTabAccess();
    const name = document.getElementById('import-name').value + `-${x0/16}-${y0/16}`;
    const enc = images.encodeImagePart(currentImage, x0, y0, 16, 16, getPalette());
    await importIntoEditor(tab, true, name, "tile", 16, 16, [enc]);
}

async function importAnimation(x0, y0, w, h, stepx, stepy, count, animIdx)
{
    const tab = await getTabAccess();

    var frames = []
    for (let i = 0; i < count; i++)
    {
        var data = images.encodeImagePart(currentImage, x0 + stepx * i, y0 + stepy * i, w, h, getPalette());
        frames.push(data);
    }
    const name = document.getElementById('import-name').value + '-' + animIdx;
    await importIntoEditor(tab, true, name, "anim", w, h, frames);
}

function updateAnimationPreview()
{
    if (animationTimeoutID)
    {
        clearTimeout(animationTimeoutID);
    }

    document.querySelectorAll('#import-anim-preview .import-tiles-preview-img').forEach(
        element => {element.remove();
    });

    previewFrameCounter = 0;
    const animContainer = document.getElementById('import-anim-preview');
    var animationElements = [];
    for (let i = 0; i < currentAnimationSheetInfo.rowCount; i++)
    {
        const img = document.createElement('div');
        img.className = 'import-tiles-preview-img';
        img.title = 'Animation row ' + i;
        img.style.backgroundImage = "url('" + currentImageUrl + "')";
        img.style.backgroundSize = `${currentImage.width*2}px ${currentImage.height*2}px`;
        img.style.width = `${currentAnimationSheetInfo.cropW*2}px`;
        img.style.height = `${currentAnimationSheetInfo.cropH*2}px`;

        img.addEventListener('click', async () => {
            img.classList.add('imported');
            let x = currentAnimationSheetInfo.cropX0;
            let y = currentAnimationSheetInfo.cropY0 + currentAnimationSheetInfo.cellHeight * i;
            importAnimation(x, y, currentAnimationSheetInfo.cropW, currentAnimationSheetInfo.cropH,
                currentAnimationSheetInfo.cellWidth, 0, currentAnimationSheetInfo.frameCounts[i], i);
        });

        animContainer.appendChild(img);
        animationElements.push(img);
    }

    function updateAnim() {
        for (let i = 0; i < currentAnimationSheetInfo.rowCount; i++)
        {
            let frameIdx = previewFrameCounter % currentAnimationSheetInfo.frameCounts[i];
            let x = currentAnimationSheetInfo.cropX0 + currentAnimationSheetInfo.cellWidth * frameIdx;
            let y = currentAnimationSheetInfo.cropY0 + currentAnimationSheetInfo.cellHeight * i;
            animationElements[i].style.backgroundPosition = `-${x*2}px -${y*2}px`;
        }

        previewFrameCounter++;

        animationTimeoutID = setTimeout(updateAnim, 200);
    }
    updateAnim();

    const anim_resolution = document.getElementById('import-anim-resolution');
    anim_resolution.innerText = "(" + currentAnimationSheetInfo.cropW + "x" + currentAnimationSheetInfo.cropH + ")";
}

async function loadNewImage(url)
{
    currentImageUrl = url;

    // Image pixel data
    currentImage = await images.parseImageAsync(currentImageUrl);

    // Whole image preview
    const preview_whole = document.getElementById('import-whole-preview-img');
    preview_whole.src = currentImageUrl;
    const preview_resolution = document.getElementById('import-whole-resolution');
    preview_resolution.innerText = "(" + currentImage.width + "x" + currentImage.height + ")";

    // Cropped image preview
    const preview_crop = document.getElementById('import-crop-preview-img');
    preview_crop.style.backgroundImage = "url('" + currentImageUrl + "')";
    preview_crop.style.backgroundSize = `${currentImage.width*2}px ${currentImage.height*2}px`;
    preview_crop.style.maxWidth = `${currentImage.width*2}px`;
    preview_crop.style.maxHeight =`${currentImage.height*2}px`;

    // Split to 16x16 tiles
    document.querySelectorAll('.import-tiles-preview-img, #import-tiles-preview br').forEach(
        element => {element.remove();
    });
    const tileContainer = document.getElementById('import-tiles-preview');
    currentTiles = [];
    for (let y = 0; y < currentImage.height; y += 16)
    {
        for (let x = 0; x < currentImage.width; x += 16)
        {
            if ((x != 0 || y != 0) && images.tileIsEmpty(currentImage, x, y, 16, 16))
            {
                continue;
            }

            currentTiles.push({'x0': x, 'y0': y, 'w': 16, 'h': 16})
            
            const img = document.createElement('div');
            img.className = 'import-tiles-preview-img';
            img.title = 'Tile at ' + (x / 16) + ',' + (y / 16);
            img.style.backgroundImage = "url('" + currentImageUrl + "')";
            img.style.backgroundSize = `${currentImage.width*2}px ${currentImage.height*2}px`;
            img.style.backgroundPosition = `-${x*2}px -${y*2}px`;

            img.addEventListener('click', async () => {
                img.classList.add('imported');
                importSingleTile(x, y);
            });

            tileContainer.appendChild(img);
        }

        tileContainer.appendChild(document.createElement('br'));
    }

    // Animation preview
    // Each animation sheet row is imported as a separate animation
    currentAnimationSheetInfo = images.detectAnimationSheetSize(currentImage);
    document.getElementById('import-anim-cellw').value = currentAnimationSheetInfo.cellWidth;
    document.getElementById('import-anim-cellh').value = currentAnimationSheetInfo.cellHeight;
    document.getElementById('import-anim-cropw').value = currentAnimationSheetInfo.cropH;
    document.getElementById('import-anim-croph').value = currentAnimationSheetInfo.cropW;
    document.getElementById('import-anim-x0').value = currentAnimationSheetInfo.cropX0;
    document.getElementById('import-anim-y0').value = currentAnimationSheetInfo.cropY0;
    updateAnimationPreview();

    document.getElementById('import-preview-container').hidden = false;
}

async function importFile(file)
{
    document.getElementById('import-preview-container').hidden = true;
    const fullName = file.name.split(/[/\\]/).pop() ?? "";
    const baseName = fullName.replace(/\.[^/.]+$/, "");
    const noSpecialChars = baseName.replace(/[^a-zA-Z0-9_ -]/g, "");
    document.getElementById('import-name').value = noSpecialChars;
    return loadNewImage(URL.createObjectURL(file));
}

// Open image file by form control
document.getElementById('import-file').addEventListener('change', async () => {
    const file = document.getElementById('import-file').files?.[0];
    return importFile(file);
});

// Paste of image files
document.getElementById('import-paste').addEventListener('paste', async () => {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) {
                event.preventDefault();
                document.getElementById('import-file').value = '';
                return importFile(file);
            }
        }
    }
});

// Drag-drop of image files
const dropZone = document.getElementById('importer-main');
dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "copy";
    }
    dropZone.classList.add("is-dragover");
});

dropZone.addEventListener("dragleave", (event) => {
    if (!dropZone.contains(event.relatedTarget)) {
        dropZone.classList.remove("is-dragover");
    }
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragover");

    if (event.dataTransfer?.files?.length) {
        for (const file of event.dataTransfer.files) {
            if (file.type.startsWith("image/")) {
                document.getElementById('import-file').value = '';
                return importFile(file);
            }
        }
    }
});

// Dragging of crop window
const croppreview = document.getElementById('import-crop-preview-img');
var previousDragEvent = null;

croppreview.addEventListener('mousedown', (e) => {
    // Discard drags in the resize handle
    const area = croppreview.getBoundingClientRect();
    if (area.right - e.clientX >= 20 || area.bottom - e.clientY >= 20)
    {
        previousDragEvent = e;
        e.preventDefault();
    }
});

croppreview.addEventListener('mousemove', (e) => {
    if (e.buttons && previousDragEvent)
    {
        const deltaX = e.clientX - previousDragEvent.clientX;
        const deltaY = e.clientY - previousDragEvent.clientY;
        const x0 = (-parseInt(croppreview.style.backgroundPositionX) || 0);
        const y0 = (-parseInt(croppreview.style.backgroundPositionY) || 0);
        croppreview.style.backgroundPositionX = -Math.min(currentImage.width*2, Math.max(0, x0 - deltaX)) + 'px';
        croppreview.style.backgroundPositionY = -Math.min(currentImage.height*2, Math.max(0, y0 - deltaY)) + 'px';
        previousDragEvent = e;
        e.preventDefault();
    }
});

croppreview.addEventListener('mouseup', (e) => {
    previousDragEvent = null;
});

const resizeObserver = new ResizeObserver(() => {
    previousDragEvent = null;
});
resizeObserver.observe(croppreview);

// Import action buttons
document.getElementById('import-whole-button').addEventListener('click', async () => {
    importWholeImage(true);
});

document.getElementById('paste-whole-button').addEventListener('click', async () => {
    importWholeImage(false);
});

document.getElementById('import-crop-button').addEventListener('click', async () => {
    importCroppedImage(true);
});

document.getElementById('paste-crop-button').addEventListener('click', async () => {
    importCroppedImage(false);
});

// Select copyable text when focused
document.getElementById('import-fallback-textbox').addEventListener('click', () => {
    document.getElementById('import-fallback-textbox').select();
});

// Update animation preview when parameters are changed
document.getElementById('import-anim-cellw').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cellWidth = parseInt(e.target.value);
    updateAnimationPreview();
});

document.getElementById('import-anim-cellh').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cellHeight = parseInt(e.target.value);
    updateAnimationPreview();
});

document.getElementById('import-anim-cropw').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cropW = parseInt(e.target.value);
    updateAnimationPreview();
});

document.getElementById('import-anim-croph').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cropH = parseInt(e.target.value);
    updateAnimationPreview();
});

document.getElementById('import-anim-x0').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cropX0 = parseInt(e.target.value);
    updateAnimationPreview();
});

document.getElementById('import-anim-y0').addEventListener('change', (e) => {
    currentAnimationSheetInfo.cropY0 = parseInt(e.target.value);
    updateAnimationPreview();
});
