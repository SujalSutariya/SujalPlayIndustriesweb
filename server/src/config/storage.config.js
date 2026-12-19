// ========================================
// SUPABASE STORAGE BUCKETS
// ========================================

export const STORAGE_BUCKETS = Object.freeze({

    DRAFTS: "spi-media-drafts",

    PUBLIC_IMAGES: "spi-public-images",

    PUBLIC_DOCUMENTS: "spi-public-documents"

});


// ========================================
// ALLOWED FILE TYPES
// ========================================

export const IMAGE_MIME_TYPES = Object.freeze([

    "image/jpeg",

    "image/png",

    "image/webp"

]);


export const DOCUMENT_MIME_TYPES = Object.freeze([

    "application/pdf"

]);


// ========================================
// FILE SIZE LIMITS
// ========================================

export const STORAGE_LIMITS = Object.freeze({

    MAX_IMAGE_SIZE: 5 * 1000 * 1000,

    MAX_DOCUMENT_SIZE: 20 * 1000 * 1000,

    MAX_FILE_NAME_LENGTH: 255

});


// ========================================
// MEDIA FOLDERS
// ========================================

export const MEDIA_FOLDERS = Object.freeze({

    PRODUCTS: "products",

    CATEGORIES: "categories",

    PROJECTS: "projects",

    GALLERY: "gallery",

    CLIENTELE: "clientele",

    HOMEPAGE: "homepage",

    ABOUT: "about",

    FACTORY: "factory",

    OFFICE: "office",

    TESTIMONIALS: "testimonials",

    BRANDING: "branding",

    DOCUMENTS: "documents",

    CATALOGUES: "catalogues",

    GENERAL: "general"

});


// ========================================
// MIME TYPE EXTENSIONS
// ========================================

export const MIME_EXTENSIONS = Object.freeze({

    "image/jpeg": ".jpg",

    "image/png": ".png",

    "image/webp": ".webp",

    "application/pdf": ".pdf"

});


// ========================================
// IMAGE MIME VALIDATION
// ========================================

export function isAllowedImageType(mimeType) {

    return IMAGE_MIME_TYPES.includes(mimeType);

}


// ========================================
// DOCUMENT MIME VALIDATION
// ========================================

export function isAllowedDocumentType(mimeType) {

    return DOCUMENT_MIME_TYPES.includes(mimeType);

}


// ========================================
// MEDIA FOLDER VALIDATION
// ========================================

export function isAllowedMediaFolder(folder) {

    return Object.values(MEDIA_FOLDERS)

        .includes(folder);

}