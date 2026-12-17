
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    publicMediaSelect,
    serializePublicMedia
} from "../../utils/publicMedia.js";

import {
    getPagination,
    getPaginationMeta
} from "../../utils/pagination.js";


// ==========================================
// PUBLICATION PROTECTION
// ==========================================

const publishedFilter = {
    status: "PUBLISHED",
    deletedAt: null
};


// ==========================================
// PUBLIC GALLERY FILTER
// ==========================================

function getPublicGalleryWhere(type = "all") {

    const mediaTypes = {

        all: ["IMAGE", "VIDEO"],

        image: ["IMAGE"],

        video: ["VIDEO"]

    };

    return {

        ...publishedFilter,

        media: {

            is: {

                isPublic: true,

                deletedAt: null,

                type: {
                    in: mediaTypes[type]
                }

            }

        },

        OR: [

            {
                projectId: null
            },

            {

                project: {
                    is: publishedFilter
                }

            }

        ]

    };

}


// ==========================================
// PUBLIC GALLERY FIELD SELECTION
// ==========================================

const gallerySelect = {

    id: true,

    title: true,

    description: true,

    category: true,

    displayOrder: true,

    createdAt: true,

    media: {

        select: publicMediaSelect

    },

    project: {

        select: {

            id: true,

            name: true,

            slug: true,

            city: true,

            state: true

        }

    }

};


// ==========================================
// CATEGORY LABEL FORMATTING
// ==========================================

function formatCategoryLabel(category) {

    return String(category)

        .replace(/[_-]+/g, " ")

        .toLowerCase()

        .replace(
            /\b\w/g,
            character => character.toUpperCase()
        );

}


// ==========================================
// AVAILABLE GALLERY CATEGORIES
// ==========================================

export async function getGalleryCategories() {

    const groups =
        await prisma.galleryItem.groupBy({

            by: ["category"],

            where: getPublicGalleryWhere(),

            _count: {
                _all: true
            },

            orderBy: {
                category: "asc"
            }

        });

    return groups.map(group => ({

        value: group.category,

        label: formatCategoryLabel(
            group.category
        ),

        count: group._count._all

    }));

}


// ==========================================
// GALLERY FILTER VALIDATION
// ==========================================

async function buildGalleryWhere(query) {

    const filters = [

        getPublicGalleryWhere(query.type)

    ];

    if (query.category) {

        const categories =
            await getGalleryCategories();

        const category = categories.find(

            item =>
                item.value === query.category

        );

        if (!category) {

            throw ApiError.badRequest(
                "The requested gallery category is unavailable."
            );

        }

        filters.push({

            category: category.value

        });

    }

    if (query.search?.trim()) {

        const contains = {

            contains: query.search.trim(),

            mode: "insensitive"

        };

        filters.push({

            OR: [

                { title: contains },

                { description: contains }

            ]

        });

    }

    return {

        AND: filters

    };

}


// ==========================================
// GALLERY SORTING
// ==========================================

function getGalleryOrderBy(sort) {

    const sorting = {

        "display-order": [

            { displayOrder: "asc" },

            { id: "asc" }

        ],

        newest: [

            { createdAt: "desc" },

            { id: "asc" }

        ],

        oldest: [

            { createdAt: "asc" },

            { id: "asc" }

        ]

    };

    return sorting[sort]
        ?? sorting["display-order"];

}


// ==========================================
// ASPECT RATIO
// ==========================================

function getAspectRatio(media) {

    const width = Number(media?.width);

    const height = Number(media?.height);

    if (
        Number.isFinite(width) &&
        Number.isFinite(height) &&
        width > 0 &&
        height > 0
    ) {

        return `${width} / ${height}`;

    }

    return media?.type === "VIDEO"

        ? "16 / 9"

        : "4 / 3";

}


// ==========================================
// FORMAT PUBLIC GALLERY ITEM
// ==========================================

function formatGalleryItem(item) {

    const media =
        serializePublicMedia(item.media);

    if (!media) {

        return null;

    }

    const project = item.project

        ? {

            id: item.project.id,

            name: item.project.name,

            slug: item.project.slug,

            location: [

                item.project.city,

                item.project.state

            ].filter(Boolean).join(", "),

            url:
                `/projects/${item.project.slug}`

        }

        : null;

    return {

        id: item.id,

        title:
            item.title ||
            media.title ||
            "Gallery Media",

        description:
            item.description ?? null,

        category:
            item.category,

        categoryLabel:
            formatCategoryLabel(item.category),

        type:
            media.type === "VIDEO"
                ? "video"
                : "image",

        src:
            media.url,

        poster: null,

        altText:
            media.altText || item.title || "",

        aspectRatio:
            getAspectRatio(media),

        media,

        project,

        projectSlug:
            project?.slug ?? null,

        displayOrder:
            item.displayOrder

    };

}


// ==========================================
// GET PUBLIC GALLERY
// ==========================================

export async function getPublicGallery(query) {

    const where =
        await buildGalleryWhere(query);

    const {
        skip,
        take
    } = getPagination({

        page: query.page,

        limit: query.limit

    });

    const [items, total] =
        await Promise.all([

            prisma.galleryItem.findMany({

                where,

                select: gallerySelect,

                orderBy:
                    getGalleryOrderBy(query.sort),

                skip,

                take

            }),

            prisma.galleryItem.count({

                where

            })

        ]);

    return {

        data: items

            .map(formatGalleryItem)

            .filter(Boolean),

        meta: {

            ...getPaginationMeta({

                page: query.page,

                limit: query.limit,

                total

            }),

            requestedLanguage:
                query.language,

            contentLanguage: "en"

        }

    };

}
