// MakeCode Arcade image import code based on
// https://github.com/riknoll/pxt-arcade-asset-tool
//
// Palette definitions from
// https://github.com/microsoft/pxt/blob/master/react-common/components/palette/Palettes.ts
//
// MIT License
//
// Copyright (c) Microsoft Corporation. All rights reserved.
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
//

export const defaultPalette = {
    id: -1,
    name: "Arcade (default)",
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


export const Adafruit = {
    id: "Adafruit",
    name: ("Adafruit"),
    parsed: { colors: [
        "#000000",
        "#FFFFFF",
        "#FF0000",
        "#FF007D",
        "#FF7a00",
        "#e5FF00",
        "#2D9F00",
        "#00FF72",
        "#0034FF",
        "#17ABFF",
        "#C600FF",
        "#636363",
        "#7400DB",
        "#00EFFF",
        "#DF2929",
        "#000000",
    ]}
};

// https://lospec.com/palette-list/vanilla-milkshake missing #e9f59d
export const Pastel = {
    id: "Pastel",
    name: ("Pastel"),
    parsed: { colors: [
        "#000000",
        "#fff7e4",
        "#f98284",
        "#feaae4",
        "#ffc384",
        "#fff7a0",
        "#87a889",
        "#b0eb93",
        "#b0a9e4",
        "#accce4",
        "#b3e3da",
        "#d9c8bf",
        "#6c5671",
        "#ffe6c6",
        "#dea38b",
        "#28282e",
    ]}
};


export const Matte = {
    id: "Matte",
    name: ("Matte"),
    parsed: { colors: [
        "#000000",
        "#FFF1E8",
        "#FF004D",
        "#FF77A8",
        "#FFA300",
        "#FFEC27",
        "#008751",
        "#00E436",
        "#29ADFF",
        "#C2C3C7",
        "#7E2553",
        "#83769C",
        "#5F574F",
        "#FFCCAA",
        "#AB5236",
        "#1D2B53",
    ]}
};


export const Grayscale = {
    id: "Grayscale",
    name: ("Grayscale"),
    parsed: { colors: [
        "#000000",
        "#FFFFFF",
        "#EDEDED",
        "#DBDBDB",
        "#C8C8C8",
        "#B6B6B6",
        "#A4A4A4",
        "#929292",
        "#808080",
        "#6D6D6D",
        "#5B5B5B",
        "#494949",
        "#373737",
        "#242424",
        "#121212",
        "#000000",
    ]}
};


// https://lospec.com/palette-list/poke14 with #b56edd added for purple
export const Poke = {
    id: "Poke",
    name: ("Poke"),
    parsed: { colors: [
        "#000000",
        "#ffffff",
        "#d45362",
        "#e8958b",
        "#cc8945",
        "#f5dc8c",
        "#417d53",
        "#5dd48f",
        "#5162c2",
        "#6cadeb",
        "#b56edd",
        "#8f3f29",
        "#612431",
        "#c0fac2",
        "#24325e",
        "#1b1221",
    ]}
};


// https://lospec.com/palette-list/warioware-diy
export const DIY = {
    id: "DIY",
    name: ("DIY"),
    parsed: { colors: [
        "#000000",
        "#f8f8f8",
        "#f80000",
        "#FF93C4",
        "#f8a830",
        "#f8f858",
        "#089050",
        "#70d038",
        "#2868c0",
        "#10c0c8",
        "#c868e8",
        "#c0c0c0",
        "#787878",
        "#f8d898",
        "#c04800",
        "#000000",
    ]}
};


// https://lospec.com/palette-list/still-life
export const StillLife = {
    id: "StillLife",
    name: ("Still Life"),
    parsed: { colors: [
        "#000000",
        "#a8e4d4",
        "#d13b27",
        "#e07f8a",
        "#cc8218",
        "#b3e868",
        "#5d853a",
        "#68c127",
        "#286fb8",
        "#9b8bff",
        "#3f2811",
        "#513155",
        "#122615",
        "#c7b581",
        "#7a2222",
        "#000000",
    ]}
};


// https://lospec.com/palette-list/steam-lords, missing 0xa0b9ba
export const SteamPunk = {
    id: "SteamPunk",
    name: ("Steam Punk"),
    parsed: { colors: [
        "#000000",
        "#c0d1cc",
        "#603b3a",
        "#170e19",
        "#775c4f",
        "#77744f",
        "#4f7754",
        "#a19f7c",
        "#4f5277",
        "#65738c",
        "#3a604a",
        "#213b25",
        "#433a60",
        "#7c94a1",
        "#3b2137",
        "#2f213b",
    ]}
};

// https://lospec.com/palette-list/sweetie-16, missing 0x73eff7
export const Sweet = {
    id: "Sweet",
    name: ("Sweet"),
    parsed: { colors: [
        "#000000",
        "#f4f4f4",
        "#b13e53",
        "#a7f070",
        "#ef7d57",
        "#ffcd75",
        "#257179",
        "#38b764",
        "#29366f",
        "#3b5dc9",
        "#41a6f6",
        "#566c86",
        "#333c57",
        "#94b0c2",
        "#5d275d",
        "#1a1c2c",
    ]}
};


// https://lospec.com/palette-list/na16, missing 0x70377f
export const Adventure = {
    id: "Adventure",
    name: ("Adventure"),
    parsed: { colors: [
        "#000000",
        "#f5edba",
        "#9d303b",
        "#d26471",
        "#e4943a",
        "#c0c741",
        "#647d34",
        "#34859d",
        "#17434b",
        "#7ec4c1",
        "#584563",
        "#8c8fae",
        "#3e2137",
        "#d79b7d",
        "#9a6348",
        "#1f0e1c",
    ]}
};

export const PaletteList = [
    defaultPalette, Matte, Pastel, Sweet,
    Poke, Adventure, DIY,
    Adafruit, StillLife, SteamPunk, Grayscale
];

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
