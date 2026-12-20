import {publicMediaSelect,serializePublicMedia} from "../../utils/publicMedia.js";

import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    getPublicCategories
} from "./category.service.js";


// ==========================================
// PUBLIC CONTENT FILTER
// ==========================================

const publicSectionWhere = {

    status: "PUBLISHED",

    isVisible: true

};


// ==========================================
// SECTION ORDER
// ==========================================

const sectionOrder = [

    { displayOrder: "asc" },

    { id: "asc" }

];


// ==========================================
// HOMEPAGE SECTION FIELDS
// ==========================================

const homepageSectionSelect = {

    id: true,

    sectionKey:true,highlight:true,coverMedia:{select:publicMediaSelect},

    type: true,

    kicker: true,

    heading: true,

    description: true,

    buttonText: true,

    buttonLink: true,

    secondaryButtonText: true,

    secondaryButtonLink: true,

    displayOrder: true

};


// ==========================================
// ABOUT US SECTION FIELDS
// ==========================================

const aboutSectionSelect = {

    id: true,

    sectionKey:true,highlight:true,coverMedia:{select:publicMediaSelect},

    type: true,

    kicker: true,

    heading: true,

    description: true,

    displayOrder: true

};


// ==========================================
// HOMEPAGE ITEM FIELDS
// ==========================================

const homepageItemSelect = {

    id: true,

    sectionId: true,

    itemKey:true,media:{select:publicMediaSelect},

    title: true,

    description: true,

    value: true,

    categoryId: true,

    displayOrder: true,

    isVisible: true

};


// ==========================================
// ABOUT US ITEM FIELDS
// ==========================================

const aboutItemSelect = {

    id: true,

    sectionId: true,

    itemKey:true,media:{select:publicMediaSelect},

    title: true,

    subtitle: true,

    description: true,

    value: true,

    yearLabel: true,

    displayOrder: true,

    isVisible: true

};


// ==========================================
// SAFE WEBSITE LINK
// ==========================================

function formatLink(label, url) {

    if (!label || !url) {
        return null;
    }

    // Allow internal website paths.

    if (
        url.startsWith("/") &&
        !url.startsWith("//") &&
        !url.includes("\\")
    ) {

        return {
            label,
            url
        };

    }

    // Allow valid HTTPS links only.

    try {

        const parsed = new URL(url);

        if (
            parsed.protocol !== "https:" ||
            parsed.username ||
            parsed.password
        ) {
            return null;
        }

        return {
            label,
            url: parsed.href
        };

    } catch {

        return null;

    }

}


// ==========================================
// FORMAT SECTION ITEM
// ==========================================

function formatContentItem(item) {

    return {

        id: item.id,

        itemKey: item.itemKey,

        title: item.title ?? null,

        subtitle: item.subtitle ?? null,

        description: item.description ?? null,

        value: item.value ?? null,

        yearLabel: item.yearLabel ?? null,

        displayOrder: item.displayOrder,

        image: serializePublicMedia(item.media)

    };

}


// ==========================================
// GROUP SECTION ITEMS
// ==========================================

function groupItemsBySection(items) {

    const grouped = new Map();

    for (const item of items) {

        if (!grouped.has(item.sectionId)) {

            grouped.set(item.sectionId, []);

        }

        grouped.get(item.sectionId).push(item);

    }

    return grouped;

}


// ==========================================
// FORMAT HOMEPAGE SECTION
// ==========================================

function formatHomepageSection(
    section,
    items,
    categoryMap
) {

    const formattedItems = items

        .map(item => {

            const formatted =
                formatContentItem(item);

            // Resolve existing category references.
            // Unavailable categories remain hidden.

            if (item.categoryId) {

                const category =
                    categoryMap.get(item.categoryId);

                if (!category) {

                    return null;

                }

                return {

                    ...formatted,

                    categoryId: category.id,

                    title: category.name,

                    description: category.description,

                    image: category.image,

                    url: category.url,

                    category

                };

            }

            return formatted;

        })

        .filter(Boolean);


    return {

        id: section.id,

        sectionKey: section.sectionKey,

        type: section.type,

        kicker: section.kicker,

        heading: section.heading,highlight:section.highlight,

        description: section.description,

        displayOrder: section.displayOrder,

        primaryButton: formatLink(

            section.buttonText,

            section.buttonLink

        ),

        secondaryButton: formatLink(

            section.secondaryButtonText,

            section.secondaryButtonLink

        ),

        image: serializePublicMedia(section.coverMedia),

        items: formattedItems

    };

}


// ==========================================
// FORMAT ABOUT US SECTION
// ==========================================

function formatAboutSection(section, items) {
 if(section.sectionKey.startsWith("certification-"))return {id:section.id,sectionKey:section.sectionKey,heading:section.heading,kicker:section.kicker,description:section.description,items:[]}


    return {

        id: section.id,

        sectionKey: section.sectionKey,

        type: section.type,

        kicker: section.kicker,

        heading: section.heading,highlight:section.highlight,

        description: section.description,

        displayOrder: section.displayOrder,

        image: serializePublicMedia(section.coverMedia),

        items: items.map(formatContentItem)

    };

}


// ==========================================
// LOAD HOMEPAGE CONTENT
// ==========================================

async function loadHomepageSections(
    language,
    sectionKey = null
) {

    const sections =
        await prisma.homepageSection.findMany({

            where: {

                ...publicSectionWhere,

                ...(sectionKey
                    ? { sectionKey }
                    : {})

            },

            select: homepageSectionSelect,

            orderBy: sectionOrder

        });


    if (sections.length === 0) {

        return [];

    }


    const sectionIds = sections.map(
        section => section.id
    );


    const items =
        await prisma.homepageSectionItem.findMany({

            where: {

                sectionId: {
                    in: sectionIds
                },

                isVisible: true

            },

            select: homepageItemSelect,

            orderBy: sectionOrder

        });


    const requiresCategories = items.some(

        item => Boolean(item.categoryId)

    );


    const categories = requiresCategories

        ? await getPublicCategories(language)

        : [];


    const categoryMap = new Map(

        categories.map(category => [

            category.id,

            category

        ])

    );


    const groupedItems =
        groupItemsBySection(items);


    return sections.map(section =>

        formatHomepageSection(

            section,

            groupedItems.get(section.id) ?? [],

            categoryMap

        )

    );

}


// ==========================================
// LOAD ABOUT US CONTENT
// ==========================================

async function loadAboutSections(
    sectionKey = null
) {

    const sections =
        await prisma.aboutSection.findMany({

            where: {

                ...publicSectionWhere,

                ...(sectionKey
                    ? { sectionKey }
                    : {})

            },

            select: aboutSectionSelect,

            orderBy: sectionOrder

        });


    if (sections.length === 0) {

        return [];

    }


    const sectionIds = sections.map(
        section => section.id
    );


    const items =
        await prisma.aboutSectionItem.findMany({

            where: {

                sectionId: {
                    in: sectionIds
                },

                isVisible: true

            },

            select: aboutItemSelect,

            orderBy: sectionOrder

        });


    const groupedItems =
        groupItemsBySection(items);


    return sections.map(section =>

        formatAboutSection(

            section,

            groupedItems.get(section.id) ?? []

        )

    );

}


// ==========================================
// GET COMPLETE HOMEPAGE
// ==========================================

export async function getPublicHomepage(
    language = "en"
) {

    const sections =
        await loadHomepageSections(language);


    return {

        pageKey: "home",

        requestedLanguage: language,

        contentLanguage: "en",

        sectionCount: sections.length,

        sections

    };

}


// ==========================================
// GET INDIVIDUAL HOMEPAGE SECTION
// ==========================================

export async function getPublicHomepageSection(
    sectionKey,
    language = "en"
) {

    const sections =
        await loadHomepageSections(

            language,

            sectionKey

        );


    const section = sections[0];


    if (!section) {

        throw ApiError.notFound(

            "The requested homepage section is unavailable."

        );

    }


    return {

        ...section,

        requestedLanguage: language,

        contentLanguage: "en"

    };

}


// ==========================================
// GET COMPLETE ABOUT US PAGE
// ==========================================

export async function getPublicAbout(
    language = "en"
) {

    const sections =
        await loadAboutSections();


    return {

        pageKey: "about",

        requestedLanguage: language,

        contentLanguage: "en",

        sectionCount: sections.length,

        sections

    };

}


// ==========================================
// GET INDIVIDUAL ABOUT US SECTION
// ==========================================

export async function getPublicAboutSection(
    sectionKey,
    language = "en"
) {

    const sections =
        await loadAboutSections(sectionKey);


    const section = sections[0];


    if (!section) {

        throw ApiError.notFound(

            "The requested About Us section is unavailable."

        );

    }


    return {

        ...section,

        requestedLanguage: language,

        contentLanguage: "en"

    };

}
