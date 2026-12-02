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

export const defaultPalette = {
    id: -1,
    name: "__def__",
    extension: ".txt",
    data: "",
    parsed: {
        name: "default",
        colors: [
            "#000000",
            "#ffffff",
            "#ff2121",
            "#ff93c4",
            "#ff8135",
            "#fff609",
            "#249ca3",
            "#78dc52",
            "#003fad",
            "#87f2ff",
            "#8e2ec4",
            "#a4839f",
            "#5c406c",
            "#e5cdc4",
            "#91463d",
            "#000000"
        ]
    }
};

const supportedTypes = [".gpl", ".txt", ".hex"];

export function isPaletteFile(extension) {
    return supportedTypes.indexOf(extension.toLowerCase()) !== -1;
}

export function parsePaletteFile(file) {
    let res;

    const text = atob(file.data);

    switch (file.extension.toLowerCase()) {
        case ".gpl":
            res = parseGPL(text);
            break;
        case ".hex":
            res = parseHEX(text);
            break;
        case ".txt":
            res = parseTXT(text);
            break;
    }

    if (!res.name) {
        res.name = file.name;
    }

    return res;
}

export function parseGPL(text) {
    const lines = text.split(/\n/);
    let name;
    const colors = ["#000000"];

    for (const line of lines) {
        if (line.indexOf("#Palette Name:") === 0) {
            name = line.substr(14).trim();
        }
        else if (startsWith(line, "GIMP") || startsWith(line, "#") || !line.trim()) {
            continue;
        }
        else {
            const color = line.split(/\s+/).filter(c => startsWith(c, "#"));
            if (color.length === 1) {
                colors.push(color[0].toLowerCase());
            }
        }
    }

    return {
        name,
        colors
    };
}

export function parseHEX(text) {
    const lines = text.split(/\n/);
    const colors = ["#000000"];

    for (let line of lines) {
        if (/[A-Fa-f0-9]{6}/.test(line)) {
            colors.push("#" + line.toLowerCase());
        }
    }

    return {
        colors
    };
}

export function parseTXT(text) {
    const lines = text.split(/\n/);
    let name;
    const colors = ["#000000"];

    for (let line of lines) {
        line = line.trim();
        if (startsWith(line, ";Palette Name:")) {
            name = line.substr(14);
        }
        else if (/[A-Fa-f0-9]{6}/.test(line)) {
            colors.push("#" + line.toLowerCase());
        }
        else if (/[A-Fa-f0-9]{8}/.test(line)) {
            // First two characters are alpha, just strip it out
            colors.push("#" + line.substr(2).toLowerCase());
        }
    }

    return {
        name,
        colors
    };
}

export function encodePalette(colors) {
    const buf = new Uint8Array(colors.length * 3);
    for (let i = 0; i < colors.length; i++) {
        const color = parseColorString(colors[i]);
        const start = i * 3;
        buf[start] = _r(color);
        buf[start + 1] = _g(color);
        buf[start + 2] = _b(color);
    }
    return util.toHex(buf);
}

export function toNumbers(colors) {
    const res = [];
    for (let i = 0; i < colors.length; i++) {
        const color = parseColorString(colors[i]);
        res.push([_r(color), _g(color), _b(color)]);
    }
    return res;
}

export function getName(file) {
    return file.parsed.name || file.name.substr(0, file.name.length - file.extension.length);
}

function parseColorString(color) {
    if (color) {
        if (color.length === 6) {
            return parseInt("0x" + color);
        }
        else if (color.length === 7) {
            return parseInt("0x" + color.substr(1));
        }
    }
    return 0;
}

function _r(color) { return (color >> 16) & 0xff; }
function _g(color) { return (color >> 8) & 0xff; }
function _b(color) { return color & 0xff; }

function startsWith(str, prefix) { return str.indexOf(prefix) === 0; }
