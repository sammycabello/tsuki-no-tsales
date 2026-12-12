export interface TntItemMeta {
    feeling: string;
    condition: string;
    size: string;
    shipping: string;
    returns: string;
}

const DEFAULT_META: TntItemMeta = {
    feeling: "Bad year leftovers",
    condition: "Used (a lot)",
    size: "One size",
    shipping: "Wrapped in old newspaper.",
    returns: "No returns. Once it's yours, I don't want it back.",
};

const ITEM_META_RULES: Array<{ match: string; meta: TntItemMeta }> = [
    {
        match: "console",
        meta: {
            feeling: "Nostalgia for a better past",
            condition: "Dead screen, peeling stickers",
            size: "Pocket-sized",
            shipping: "Ships without batteries or a time machine.",
            returns: "Only if you somehow get it to boot up.",
        },
    },
    {
        match: "tire",
        meta: {
            feeling: "Insecurity",
            condition: "Flat, patched twice, still leaking",
            size: "Too big for the trunk",
            shipping: "Rolls slow. Loses air on the way.",
            returns: "No returns. Please take it far away.",
        },
    },
    {
        match: "mask",
        meta: {
            feeling: "Imposter syndrome",
            condition: "Cracked near the eye, mildly unsettling",
            size: "Fits any tired face",
            shipping: "Plain brown box so nobody sees it arrive.",
            returns: "Definitely not putting this back on.",
        },
    },
    {
        match: "bike",
        meta: {
            feeling: "Fear of growing up",
            condition: "90s mint frame, brakes rusted shut",
            size: "Too small for me now",
            shipping: "You'll have to carry it, the wheels don't spin.",
            returns: "Only if you manage to unjam the brakes.",
        },
    },
    {
        match: "clock",
        meta: {
            feeling: "Grief and absence",
            condition: "Dusty glass, stuck at 3:17",
            size: "Wall-mounted",
            shipping: "Packed carefully with extra bubble wrap.",
            returns: "No returns. Time needs to move again.",
        },
    },
    {
        match: "cassette",
        meta: {
            feeling: "Overthinking and insomnia",
            condition: "Magnetic tape pulled out and knotted",
            size: "90 minutes of 4 AM noise",
            shipping: "Ships as a tangled mess. No pencil included.",
            returns: "No returns. Keep the loop.",
        },
    },
    {
        match: "keyboard",
        meta: {
            feeling: "Procrastination and half-sent drafts",
            condition: "Yellowed plastic, Enter key snapped off",
            size: "Full-size 90s desktop",
            shipping: "Loud clicks guaranteed inside the box.",
            returns: "No returns. Finish what I couldn't send.",
        },
    },
    {
        match: "backpack",
        meta: {
            feeling: "Burnout from carrying too much",
            condition: "Faded navy canvas, zipper barely closes",
            size: "Way heavier than it looks",
            shipping: "Extra postage for the rocks inside.",
            returns: "No returns. My shoulders need a break.",
        },
    },
    {
        match: "mirror",
        meta: {
            feeling: "Self-doubt",
            condition: "Spiderweb crack right down the glass",
            size: "Fits in a coat pocket",
            shipping: "Wrapped tight so it doesn't shed glass.",
            returns: "No returns. Seven years of bad luck already paid.",
        },
    },
    {
        match: "cd",
        meta: {
            feeling: "Forgotten plans",
            condition: "Scratched discs, smudged marker labels",
            size: "Stack of 15",
            shipping: "Ships on a cracked plastic spindle.",
            returns: "No returns. Half of them won't mount anyway.",
        },
    },
    {
        match: "camera",
        meta: {
            feeling: "Missed moments and hesitation",
            condition: "Dead flash, counter stuck on 27",
            size: "Disposable 35mm",
            shipping: "Do not x-ray at the airport (nothing's on it anyway).",
            returns: "No returns. Take a photo of something better.",
        },
    },
    {
        match: "earbuds",
        meta: {
            feeling: "Static and emotional noise",
            condition: "Frayed jack, left side cuts out",
            size: "Tangled cord",
            shipping: "Arrives in the exact knot pictured.",
            returns: "No returns. Good luck untangling them.",
        },
    },
];

export function getTntItemMeta(productName?: string): TntItemMeta {
    if (!productName) return DEFAULT_META;
    const lower = productName.toLowerCase();
    for (const rule of ITEM_META_RULES) {
        if (lower.includes(rule.match)) {
            return rule.meta;
        }
    }
    return DEFAULT_META;
}
