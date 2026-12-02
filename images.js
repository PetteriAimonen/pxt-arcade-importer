// MakeCode Arcade image import code based on
// https://github.com/riknoll/pxt-arcade-asset-tool
//
// MIT License
//
// Copyright (c) 2018 Sam El-Husseini
// Copyright (c) 2019 Richard Knoll
// Copyright (c) 2026 Petteri Aimonen
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import * as palette from "./palette.js";

export async function parseImageAsync(encoded) {
    const loaded = await loadImageAsync(encoded);
    const canvas = document.createElement("canvas");
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(loaded, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);

    return {
        width: data.width,
        height: data.height,
        pixels: data.data
    };
}

async function loadImageAsync(encoded) {
    return new Promise(resolve => {
        const el = document.createElement("img");
        el.src = encoded;
        el.onload = () => {
            resolve(el);
        };
    });
}

export function encodeImage(width, height, data, colors = palette.defaultPalette.parsed.colors) {
    const colorArray = palette.toNumbers(colors);

    return f4EncodeImg(width, height, 4, (x, y) => {
        const index = y * width + x;
        return closestColor(data, index << 2, colorArray);
    });
}

export function encodeImagePart(img, x0, y0, width, height, colors = palette.defaultPalette.parsed.colors) {
    const colorArray = palette.toNumbers(colors);

    return imgEncodeImg(width, height, (x, y) => {
        const index = (y0 + y) * img.width + x0 + x;
        return closestColor(img.pixels, index << 2, colorArray);
    });
}

export function countNonTransparentPixels(img, x0, y0, width, height)
{
    let count = 0;
    for (let y = 0; y < height; y++)
    {
        for (let x = 0; x < width; x++)
        {
            const index = (y0 + y) * img.width + x0 + x;
            if (img.pixels[(index << 2) + 3] > 100)
            {
                count += 1;
            }
        }
    }

    return count;
}

export function tileIsEmpty(img, x0, y0, width, height)
{
    for (let y = 0; y < height; y++)
    {
        for (let x = 0; x < width; x++)
        {
            const index = (y0 + y) * img.width + x0 + x;
            if (img.pixels[(index << 2) + 3] > 100)
            {
                return false; // Non-transparent pixel found
            }
        }
    }

    return true;
}

function countSpans(pxcounts, threshold)
{
    let spancount = 0;
    let inspan = false;

    for (let i = 0; i < pxcounts.length; i++)
    {
        if (pxcounts[i] >= threshold)
        {
            if (!inspan) spancount++;
            inspan = true;
        }
        else
        {
            inspan = false;
        }
    }
    return spancount;
}

function detectCrop(colPxCount, cellSize)
{
    var minX = cellSize;
    var maxX = 0;
    for (let i = 0; i < colPxCount.length; i++)
    {
        if (colPxCount[i] > 0)
        {
            let x = i % cellSize;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
        }
    }

    if (maxX < minX) { minX = 0; maxX = cellSize-1; }

    return [minX, maxX - minX + 1];
}

export function detectAnimationSheetSize(img)
{
    // Check for mostly transparent rows & columns
    
    
    // Determine number of animation rows
    // A few pixels are allowed to be non-transparent to properly handle tight layouts
    const rowPxCount = Array.from({ length: img.height }, (_, y0) => countNonTransparentPixels(img, 0, y0, img.width, 1));
    const rowCount = countSpans(rowPxCount, Math.max(...rowPxCount) / 4 + 1);
    const cellHeight = Math.floor(img.height / rowCount);
    
    // Determine maximum number of columns
    // This is done both globally and per-row to better handle different animation layouts
    const colPxCount = Array.from({ length: img.width }, (_, x0) => countNonTransparentPixels(img, x0, 0, 1, img.height));
    var colCount = countSpans(colPxCount, Math.max(...colPxCount) / 4 + 1);
    for (let y = 0; y < rowCount; y++)
    {
        const colPxCount2 = Array.from({ length: img.width }, (_, x0) => countNonTransparentPixels(img, x0, y * cellHeight, 1, cellHeight));
        const colCount2 = countSpans(colPxCount, Math.max(...colPxCount2) / 4 + 1);

        if (colCount2 > colCount) colCount = colCount2;
    }
    const cellWidth = Math.floor(img.width / colCount);
    
    // Determine frame counts for each row
    var frameCounts = [];
    for (let y = 0; y < rowCount; y++)
    {
        let x = 0;
        while (x < colCount && !tileIsEmpty(img, x * cellWidth, y * cellHeight, cellWidth, cellHeight))
        {
            x++;
        }
        frameCounts.push(x);
    }

    // Determine maximum cropping
    var cropX = detectCrop(colPxCount, cellWidth);
    var cropY = detectCrop(rowPxCount, cellHeight);

    return {'colCount': colCount, 'rowCount': rowCount,
            'cellWidth': cellWidth, 'cellHeight': cellHeight,
            'cropX0': cropX[0], 'cropY0': cropY[0],
            'cropW': cropX[1], 'cropH': cropY[1],
            'frameCounts': frameCounts
        };
}

export function encodeSpriteSheet(sheet) {
    const res = [];

    const source = sheet.source.parsed;
    const columns = Math.floor(source.width / sheet.spriteWidth);
    const rows = Math.floor(source.height / sheet.spriteHeight);

    const colors = palette.toNumbers(sheet.palette.parsed.colors);

    let index = 0;
    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows; r++) {
            const left = c * sheet.spriteWidth;
            const top = r * sheet.spriteHeight;

            let getColor = (x, y) => {
                const index = (left + x) + (top + y) * source.width;
                return closestColor(source.pixels, index << 2, colors);
            };

            res.push({
                identifier: sheet.identifier + "_" + index++,
                encoded: f4EncodeImg(sheet.spriteWidth, sheet.spriteHeight, 4, getColor),
                img: imgEncodeImg(sheet.spriteWidth, sheet.spriteHeight, getColor)
            });

            if (index >= sheet.spriteCount) break;
        }
        if (index >= sheet.spriteCount) break;
    }

    return res;
}

export function encodeSprite(sprite) {
    const source = sprite.source.parsed;
    const colors = palette.toNumbers(sprite.palette.parsed.colors);

    let getColor = (x, y) => {
        const index = x + y * source.width;
        return closestColor(source.pixels, index << 2, colors);
    };

    return {
        identifier: sprite.identifier,
        encoded: f4EncodeImg(source.width, source.height, 4, getColor),
        img: imgEncodeImg(source.width, source.height, getColor)
    };
}

// use geometric distance on colors
function scale(v) {
    return v * v;
}

function closestColor(buf, pix, palette, alpha = true) {
    if (alpha && buf[pix + 3] < 100)
        return 0; // transparent
    let mindelta = 0;
    let idx = -1;
    for (let i = alpha ? 1 : 0; i < palette.length; ++i) {
        let delta = scale(palette[i][0] - buf[pix + 0]) + 2 * scale(palette[i][1] - buf[pix + 1]) + scale(palette[i][2] - buf[pix + 2]);
        if (idx < 0 || delta < mindelta) {
            idx = i;
            mindelta = delta;
        }
    }
    return idx;
}

export function f4EncodeImg(w, h, bpp, getPix) {
    let r = hex2(0xe0 | bpp) + hex2(w) + hex2(h) + "00";
    let ptr = 4;
    let curr = 0;
    let shift = 0;

    let pushBits = (n) => {
        curr |= n << shift;
        if (shift == 8 - bpp) {
            r += hex2(curr);
            ptr++;
            curr = 0;
            shift = 0;
        } else {
            shift += bpp;
        }
    };

    for (let i = 0; i < w; ++i) {
        for (let j = 0; j < h; ++j)
            pushBits(getPix(i, j));
        while (shift != 0)
            pushBits(0);
        if (bpp > 1) {
            while (ptr & 3)
                pushBits(0);
        }
    }

    return r;

    function hex2(n) {
        return ("0" + n.toString(16)).slice(-2);
    }
}

export function imgEncodeImg(w, h, getPix) {
    let res = "img`\n    ";
    for (let r = 0; r < h; r++) {
        let row = [];
        for (let c = 0; c < w; c++) {
            row.push(getPix(c, r));
        }
        res += row.map(n => n.toString(16)).join(" ");
        res += "\n    ";
    }
    res += "`";
    return res;
}
