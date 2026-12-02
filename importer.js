import * as images from "./images.js";

// Click element in the currently open tab
async function clickElement(elementSelector) {
    const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
    });

    
}

async function createNewAsset(tab, name, type, width, height, frames) {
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
        args: [name, type, width, height, frames],
        func: async (name, type, width, height, frames) => {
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
                var close = document.querySelector('.image-editor-close-button');
                if (close)
                {
                    close.focus();
                    close.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window }));
                    close.click();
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
                    widthBox.value = width;
                    widthBox.dispatchEvent(new Event("input", { bubbles: true }));
                    widthBox.dispatchEvent(new Event("change", { bubbles: true }));
                    widthBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                    await smallDelay();

                    heightBox.focus();
                    heightBox.value = height;
                    heightBox.dispatchEvent(new Event("input", { bubbles: true }));
                    heightBox.dispatchEvent(new Event("change", { bubbles: true }));
                    heightBox.dispatchEvent(new Event("focusout", { bubbles: true }));
                    await smallDelay();
                }

                // Set asset name
                var nameBox = await waitForElement('.image-editor-change-name .image-editor-input');
                nameBox.focus();
                nameBox.value = name;
                nameBox.dispatchEvent(new Event("change", { bubbles: true }));
                nameBox.dispatchEvent(new Event("focusout", { bubbles: true }));

                await smallDelay();

                // Paste graphics
                for (let i = 0; i < frames.length; i++)
                {
                    if (i > 0)
                    {
                        await clickElement('.add-frame-button');
                    }

                    const editorBox = document.querySelector(".image-editor");
                    const pastedata = new DataTransfer();
                    pastedata.setData("text/plain", frames[i]);
                    editorBox.dispatchEvent(
                        new ClipboardEvent("paste", {
                            clipboardData: pastedata,
                            bubbles: true,
                            cancelable: true,
                        })
                    );

                    await smallDelay();
                }

                // All done
                await clickElement('.image-editor-confirm');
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
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        const originPattern = new URL(tab.url).origin + "/*";
        const can_access_tab = await browser.permissions.request({ origins: [originPattern] });
        return tab;
    }
    catch
    {
        return null;
    }
}

async function importWholeImage()
{
    const tab = await getTabAccess();
    const name = document.getElementById('import-name').value;
    const enc = images.encodeImagePart(currentImage, 0, 0, currentImage.width, currentImage.height);
    await createNewAsset(tab, name, "img", currentImage.width, currentImage.height, [enc]);
}

async function importSingleTile(x0, y0)
{
    const tab = await getTabAccess();
    const name = document.getElementById('import-name').value + `-${x0/16}-${y0/16}`;
    const enc = images.encodeImagePart(currentImage, x0, y0, 16, 16);
    await createNewAsset(tab, name, "tile", 16, 16, [enc]);
}

async function importAnimation(x0, y0, w, h, stepx, stepy, count)
{
    const tab = await getTabAccess();

    var frames = []
    for (let i = 0; i < count; i++)
    {
        var data = images.encodeImagePart(currentImage, x0 + stepx * i, y0 + stepy * i, w, h);
        frames.push(data);
    }
    const name = document.getElementById('import-name').value;
    await createNewAsset(tab, name, "anim", w, h, frames);
}

async function loadNewImage(url)
{
    currentImageUrl = url;

    // Image pixel data
    currentImage = await images.parseImageAsync(currentImageUrl);

    // Single image preview
    const preview_single = document.getElementById('import-single-preview-img');
    preview_single.src = currentImageUrl;
    const preview_resolution = document.getElementById('import-single-resolution');
    preview_resolution.innerText = "(" + currentImage.width + "x" + currentImage.height + ")";

    // Split to 16x16 tiles
    document.querySelectorAll('.import-tiles-preview-img').forEach(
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
    }

    // Animation preview
    // Each animation sheet row is imported as a separate animation
    if (animationTimeoutID)
    {
        clearTimeout(animationTimeoutID);
    }

    previewFrameCounter = 0;
    const animContainer = document.getElementById('import-anim-preview');
    currentAnimationSheetInfo = images.detectAnimationSheetSize(currentImage);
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
                currentAnimationSheetInfo.cellWidth, 0, currentAnimationSheetInfo.frameCounts[i]);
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

    document.getElementById('import-preview-container').hidden = false;
}

async function importFile(file)
{
    document.getElementById('import-preview-container').hidden = true;
    const fullName = file.name.split(/[/\\]/).pop() ?? "";
    const baseName = fullName.replace(/\.[^/.]+$/, "");
    document.getElementById('import-name').value = baseName;
    return loadNewImage(URL.createObjectURL(file));
}

document.getElementById('import-file').addEventListener('change', async () => {
    const file = document.getElementById('import-file').files?.[0];
    return importFile(file);
});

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


document.getElementById('import-button').addEventListener('click', async () => {
    importWholeImage();
});

document.getElementById('import-fallback-textbox').addEventListener('click', () => {
    document.getElementById('import-fallback-textbox').select();
});
