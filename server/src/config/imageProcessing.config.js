// ========================================
// IMAGE PROCESSING CONFIGURATION
// ========================================

export const IMAGE_PROCESSING = Object.freeze({

    MAX_INPUT_PIXELS: 40_000_000,

    MAX_INPUT_DIMENSION: 12000,

    DEFAULT_QUALITY: 85,

    OUTPUT_FORMAT: "webp"

});


// ========================================
// IMAGE OPTIMIZATION PRESETS
// ========================================

export const IMAGE_PRESETS = Object.freeze({

    products: {
        width: 1600,
        height: 1600,
        quality: 85
    },

    categories: {
        width: 1400,
        height: 1400,
        quality: 85
    },

    projects: {
        width: 1920,
        height: 1920,
        quality: 85
    },

    gallery: {
        width: 1920,
        height: 1920,
        quality: 85
    },

    clientele: {
        width: 800,
        height: 800,
        lossless: true
    },

    homepage: {
        width: 2400,
        height: 1600,
        quality: 88
    },

    about: {
        width: 1920,
        height: 1920,
        quality: 85
    },

    factory: {
        width: 1920,
        height: 1920,
        quality: 85
    },

    office: {
        width: 1920,
        height: 1920,
        quality: 85
    },

    testimonials: {
        width: 800,
        height: 800,
        quality: 85
    },

    branding: {
        width: 1200,
        height: 1200,
        lossless: true
    },

    general: {
        width: 1600,
        height: 1600,
        quality: 85
    }

});


// ========================================
// GET IMAGE PRESET
// ========================================

export function getImagePreset(folder) {

    if (!Object.hasOwn(IMAGE_PRESETS, folder)) {

        throw new Error(
            "Unsupported image processing folder."
        );

    }

    return IMAGE_PRESETS[folder];

}