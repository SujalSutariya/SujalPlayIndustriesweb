import {publicMediaSelect,serializePublicMedia} from "../../utils/publicMedia.js";

import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";


// ==========================================
// PUBLICATION FILTER
// ==========================================

const publishedFilter = {

    status: "PUBLISHED",

    deletedAt: null

};


// ==========================================
// DATABASE LANGUAGE MAPPING
// ==========================================

const languageMap = Object.freeze({

    en: "EN",

    hi: "HI",

    gu: "GU"

});


// ==========================================
// PUBLIC TRANSLATION FIELDS
// ==========================================

const translationSelect = {

    language: true,

    name: true,

    description: true,

    metaTitle: true,

    metaDescription: true

};


// ==========================================
// TRANSLATION QUERY
// ==========================================

function translationQuery(language) {

    return {

        where: {

            language: languageMap[language] ?? "EN",

            status: "PUBLISHED"

        },

        select: translationSelect,

        take: 1

    };

}


// ==========================================
// SUBCATEGORY FIELD SELECTION
// ==========================================

function getSubcategorySelect(language) {

    return {

        id: true,coverMedia:{select:publicMediaSelect},

        categoryId: true,

        name: true,

        slug: true,

        description: true,

        displayOrder: true,

        translations: translationQuery(language)

    };

}


// ==========================================
// CATEGORY FIELD SELECTION
// ==========================================

function getCategorySelect(language) {

    return {

        id: true,coverMedia:{select:publicMediaSelect},

        name: true,

        slug: true,

        description: true,

        hasSubcategories: true,

        displayOrder: true,

        translations: translationQuery(language),

        subcategories: {

            where: publishedFilter,

            select: getSubcategorySelect(language),

            orderBy: [

                {
                    displayOrder: "asc"
                },

                {
                    id: "asc"
                }

            ]

        }

    };

}


// ==========================================
// ENGLISH LANGUAGE FALLBACK
// ==========================================

function resolveText(translatedValue, originalValue) {

    if (
        typeof translatedValue === "string" &&
        translatedValue.trim()
    ) {

        return translatedValue;

    }

    return originalValue ?? null;

}


function getTranslation(record, language) {

    // English content remains authoritative.

    if (language === "en") {

        return null;

    }

    return record.translations?.[0] ?? null;

}


// ==========================================
// SERIALIZE SUBCATEGORY
// ==========================================

function formatSubcategory(
    subcategory,
    categorySlug,
    language
) {

    const translation =
        getTranslation(subcategory, language);

    return {

        id: subcategory.id,

        categoryId: subcategory.categoryId,

        name: resolveText(

            translation?.name,

            subcategory.name

        ),

        slug: subcategory.slug,

        description: resolveText(

            translation?.description,

            subcategory.description

        ),

        displayOrder:
            subcategory.displayOrder,

        image: serializePublicMedia(subcategory.coverMedia),

        url:
            `/products/${categorySlug}?collection=${subcategory.slug}`,

        requestedLanguage: language,

        seo: {

            title: resolveText(
                translation?.metaTitle,
                translation?.name ||
                subcategory.name
            ),

            description: resolveText(
                translation?.metaDescription,
                translation?.description ||
                subcategory.description
            )

        }

    };

}


// ==========================================
// SERIALIZE CATEGORY
// ==========================================

function formatCategory(category, language) {

    const translation =
        getTranslation(category, language);


    const subcategories =
        category.subcategories.map(

            subcategory => formatSubcategory(

                subcategory,

                category.slug,

                language

            )

        );


    return {

        id: category.id,

        name: resolveText(

            translation?.name,

            category.name

        ),

        slug: category.slug,

        description: resolveText(

            translation?.description,

            category.description

        ),

        hasSubcategories:
            category.hasSubcategories,

        displayOrder:
            category.displayOrder,

        image: serializePublicMedia(category.coverMedia),

        url:
            `/products/${category.slug}`,

        subcategoryCount:
            subcategories.length,

        subcategories,

        requestedLanguage: language,

        seo: {

            title: resolveText(
                translation?.metaTitle,
                translation?.name ||
                category.name
            ),

            description: resolveText(
                translation?.metaDescription,
                translation?.description ||
                category.description
            )

        }

    };

}


// ==========================================
// GET ALL PUBLIC CATEGORIES
// ==========================================

export async function getPublicCategories(
    language = "en"
) {

    const categories =
        await prisma.category.findMany({

            where: publishedFilter,

            select: getCategorySelect(language),

            orderBy: [

                {
                    displayOrder: "asc"
                },

                {
                    id: "asc"
                }

            ]

        });

    return categories.map(

        category => formatCategory(
            category,
            language
        )

    );

}


// ==========================================
// GET INDIVIDUAL CATEGORY
// ==========================================

export async function getPublicCategory(
    slug,
    language = "en"
) {

    const category =
        await prisma.category.findFirst({

            where: {

                ...publishedFilter,

                slug

            },

            select: getCategorySelect(language)

        });


    if (!category) {

        throw ApiError.notFound(
            "The requested category was not found."
        );

    }

    return formatCategory(
        category,
        language
    );

}


// ==========================================
// GET CATEGORY SUBCATEGORIES
// ==========================================

export async function getPublicSubcategories(
    categorySlug,
    language = "en"
) {

    const category =
        await getPublicCategory(

            categorySlug,

            language

        );

    return category.hasSubcategories

        ? category.subcategories

        : [];

}


// ==========================================
// GET INDIVIDUAL SUBCATEGORY
// ==========================================

export async function getPublicSubcategory(
    categorySlug,
    subcategorySlug,
    language = "en"
) {

    const category =
        await getPublicCategory(

            categorySlug,

            language

        );


    if (!category.hasSubcategories) {

        throw ApiError.notFound(
            "This category does not contain subcategories."
        );

    }


    const subcategory =
        category.subcategories.find(

            item =>
                item.slug === subcategorySlug

        );


    if (!subcategory) {

        throw ApiError.notFound(
            "The requested subcategory was not found."
        );

    }

    return subcategory;

}
