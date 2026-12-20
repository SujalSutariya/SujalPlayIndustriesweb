
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    getPagination,
    getPaginationMeta
} from "../../utils/pagination.js";

import {
    publicMediaSelect,
    serializePublicMedia
} from "../../utils/publicMedia.js";

import {
    PROJECT_SECTORS
} from "../../validators/project.validator.js";


// ==========================================
// PUBLICATION PROTECTION
// ==========================================

const publishedFilter = {

    status: "PUBLISHED",

    deletedAt: null

};


const defaultOrder = [

    { displayOrder: "asc" },

    { id: "asc" }

];


const languageMap = Object.freeze({

    en: "EN",

    hi: "HI",

    gu: "GU"

});


// ==========================================
// LANGUAGE FALLBACK
// ==========================================

function resolveText(translated, original) {

    if (
        typeof translated === "string" &&
        translated.trim()
    ) {

        return translated;

    }

    return original ?? null;

}


function getTranslation(record, language) {

    if (language === "en") {

        return null;

    }

    return record.translations?.[0] ?? null;

}


// ==========================================
// PROJECT TRANSLATION SELECTION
// ==========================================

function getTranslationQuery(language) {

    return {

        where: {

            language:
                languageMap[language] ?? "EN",

            status: "PUBLISHED"

        },

        select: {

            name: true,

            shortDescription: true,

            description: true,

            scopeOfWork: true,

            metaTitle: true,

            metaDescription: true

        },

        take: 1

    };

}


// ==========================================
// PUBLIC IMAGE FORMATTING
// ==========================================

function formatPublicImage(media) {

    if (
        !media ||
        media.type !== "IMAGE" ||
        !media.isPublic ||
        media.deletedAt
    ) {

        return null;

    }

    return serializePublicMedia(media);

}


// ==========================================
// PROJECT FIELD SELECTION
// ==========================================

function getProjectSelect(language) {

    return {

        id: true,

        name: true,

        slug: true,

        clientName: true,

        sector: true,

        stage: true,

        city: true,

        state: true,

        country: true,

        shortDescription: true,

        completionDate: true,

        isFeatured: true,

        displayOrder: true,

        publishedAt: true,

        createdAt: true,

        coverMedia: {

            select: publicMediaSelect

        },

        translations:

            getTranslationQuery(language)

    };

}


// ==========================================
// FORMAT PROJECT CARD
// ==========================================

function formatProject(project, language) {

    const translation =
        getTranslation(project, language);


    const name = resolveText(

        translation?.name,

        project.name

    );


    const shortDescription = resolveText(

        translation?.shortDescription,

        project.shortDescription

    );


    return {

        id: project.id,

        name,

        // Compatibility with existing frontend.

        title: name,

        slug: project.slug,

        client: project.clientName,

        sector: project.sector,

        sectorLabel:

            PROJECT_SECTORS[project.sector] ??
            project.sector,

        stage: project.stage,

        city: project.city,

        state: project.state,

        country: project.country,

        location: [

            project.city,

            project.state,

            project.country

        ].filter(Boolean).join(", "),

        shortDescription,

        completionDate:

            project.completionDate
                ? project.completionDate
                    .toISOString()
                    .slice(0, 10)
                : null,

        year:

            project.completionDate
                ? project.completionDate
                    .getUTCFullYear()
                : null,

        featured: project.isFeatured,

        displayOrder: project.displayOrder,

        cover:

            formatPublicImage(project.coverMedia),

        url: `/projects/${project.slug}`,

        requestedLanguage: language,

        seo: {

            title:

                resolveText(
                    translation?.metaTitle,
                    name
                ),

            description:

                resolveText(
                    translation?.metaDescription,
                    shortDescription
                )

        }

    };

}


// ==========================================
// PROJECT SORTING
// ==========================================

function getProjectOrderBy(sort) {

    const sorting = {

        "display-order": defaultOrder,

        "newest": [

            {
                completionDate: {
                    sort: "desc",
                    nulls: "last"
                }
            },

            { createdAt: "desc" },

            { id: "asc" }

        ],

        "oldest": [

            {
                completionDate: {
                    sort: "asc",
                    nulls: "last"
                }
            },

            { createdAt: "asc" },

            { id: "asc" }

        ],

        "name-asc": [

            { name: "asc" },

            { id: "asc" }

        ],

        "name-desc": [

            { name: "desc" },

            { id: "asc" }

        ]

    };

    return sorting[sort] ?? defaultOrder;

}


// ==========================================
// PROJECT SEARCH FILTER
// ==========================================

function buildSearchFilter(search, language) {

    if (!search?.trim()) {

        return null;

    }


    const contains = {

        contains: search.trim(),

        mode: "insensitive"

    };


    const conditions = [

        { name: contains },

        { clientName: contains },

        { city: contains },

        { state: contains },

        { shortDescription: contains },

        { description: contains }

    ];


    if (language !== "en") {

        conditions.push({

            translations: {

                some: {

                    language: languageMap[language],

                    status: "PUBLISHED",

                    OR: [

                        { name: contains },

                        { shortDescription: contains },

                        { description: contains }

                    ]

                }

            }

        });

    }


    return {

        OR: conditions

    };

}


// ==========================================
// BUILD PROJECT FILTERS
// ==========================================

function buildProjectWhere(query) {

    const filters = [

        publishedFilter

    ];


    if (query.sector) {

        filters.push({

            sector: query.sector

        });

    }


    if (query.state) {

        filters.push({

            state: {

                equals: query.state,

                mode: "insensitive"

            }

        });

    }


    if (query.city) {

        filters.push({

            city: {

                equals: query.city,

                mode: "insensitive"

            }

        });

    }


    if (typeof query.featured === "boolean") {

        filters.push({

            isFeatured: query.featured

        });

    }


    const searchFilter = buildSearchFilter(

        query.search,

        query.language

    );


    if (searchFilter) {

        filters.push(searchFilter);

    }


    return {

        AND: filters

    };

}


// ==========================================
// GET PUBLIC PROJECTS
// ==========================================

export async function getPublicProjects(

    query,

    db = prisma

) {

    const {

        page,

        limit,

        sort,

        language

    } = query;


    const where =
        buildProjectWhere(query);


    const {

        skip,

        take

    } = getPagination({

        page,

        limit

    });


    const [projects, total] =
        await Promise.all([

            db.project.findMany({

                where,

                select:

                    getProjectSelect(language),

                orderBy:

                    getProjectOrderBy(sort),

                skip,

                take

            }),

            db.project.count({

                where

            })

        ]);


    return {

        data: projects.map(

            project => formatProject(

                project,

                language

            )

        ),

        meta: getPaginationMeta({

            page,

            limit,

            total

        })

    };

}


// ==========================================
// GET FEATURED INSTALLATIONS
// ==========================================

export async function getFeaturedProjects({

    limit = 6,

    language = "en"

} = {}) {

    const projects =
        await prisma.project.findMany({

            where: {

                ...publishedFilter,

                isFeatured: true

            },

            select:

                getProjectSelect(language),

            orderBy: defaultOrder,

            take: limit

        });


    return projects.map(

        project => formatProject(

            project,

            language

        )

    );

}


// ==========================================
// GET PROJECT SECTORS WITH COUNTS
// ==========================================

export async function getProjectSectors() {

    const groups =
        await prisma.project.groupBy({

            by: ["sector"],

            where: publishedFilter,

            _count: {

                _all: true

            }

        });


    const countMap = new Map(

        groups.map(group => [

            group.sector,

            group._count._all

        ])

    );


    return Object.entries(PROJECT_SECTORS)

        .map(([value, label]) => ({

            value,

            label,

            count: countMap.get(value) ?? 0

        }));

}


// ==========================================
// INSTALLED PRODUCT PUBLICATION FILTER
// ==========================================

const publicInstalledProductWhere = {

    ...publishedFilter,

    category: {

        is: publishedFilter

    },

    OR: [

        {

            subcategoryId: null

        },

        {

            subcategory: {

                is: publishedFilter

            }

        }

    ]

};


// ==========================================
// PROJECT DETAILS SELECTION
// ==========================================

function getProjectDetailsSelect(language) {

    return {

        ...getProjectSelect(language),

        description: true,

        scopeOfWork: true,

        media: {

            where: {

                media: {

                    is: {

                        type: "IMAGE",

                        isPublic: true,

                        deletedAt: null

                    }

                }

            },

            select: {

                id: true,

                caption: true,

                displayOrder: true,

                media: {

                    select: publicMediaSelect

                }

            },

            orderBy: defaultOrder

        },

        products: {

            where: {

                product: {

                    is: publicInstalledProductWhere

                }

            },

            select: {

                id: true,

                displayOrder: true,

                product: {

                    select: {

                        id: true,

                        name: true,

                        code: true,

                        slug: true,

                        category: {

                            select: {

                                name: true,

                                slug: true

                            }

                        },

                        coverMedia: {

                            select: publicMediaSelect

                        },

                        translations: {

                            where: {

                                language:
                                    languageMap[language],

                                status: "PUBLISHED"

                            },

                            select: {

                                name: true

                            },

                            take: 1

                        }

                    }

                }

            },

            orderBy: defaultOrder

        }

    };

}


// ==========================================
// FORMAT PROJECT GALLERY
// ==========================================

function formatProjectGallery(project) {

    const images = [];

    const usedIds = new Set();


    const cover =
        formatPublicImage(project.coverMedia);


    if (cover) {

        images.push({

            ...cover,

            caption: project.media?.find(x=>x.media?.id===cover.id)?.caption||null,

            isCover: true

        });


        usedIds.add(cover.id);

    }


    for (const item of project.media ?? []) {

        const image =
            formatPublicImage(item.media);


        if (
            !image ||
            usedIds.has(image.id)
        ) {

            continue;

        }


        images.push({

            ...image,

            caption: item.caption,

            isCover: false

        });


        usedIds.add(image.id);

    }


    return images;

}


// ==========================================
// FORMAT INSTALLED PRODUCTS
// ==========================================

function formatInstalledProducts(
    records,
    language
) {

    return records.map(record => {

        const product = record.product;


        const translation =
            getTranslation(product, language);


        return {

            id: product.id,

            name: resolveText(

                translation?.name,

                product.name

            ),

            code: product.code,

            slug: product.slug,

            category: product.category,

            image:

                formatPublicImage(product.coverMedia),

            url:

                `/products/${product.category.slug}/${product.slug}`

        };

    });

}


// ==========================================
// FIND A PUBLIC PROJECT
// ==========================================

async function findPublicProject(

    slug,

    select,

    db = prisma

) {

    const project =
        await db.project.findFirst({

            where: {

                ...publishedFilter,

                slug

            },

            select

        });


    if (!project) {

        throw ApiError.notFound(

            "The requested project was not found."

        );

    }


    return project;

}


// ==========================================
// GET PROJECT DETAILS
// ==========================================

export async function getPublicProjectDetails(

    slug,

    language = "en",

    db = prisma

) {

    const project = await findPublicProject(

        slug,

        getProjectDetailsSelect(language),

        db

    );


    const baseProject =
        formatProject(project, language);


    const translation =
        getTranslation(project, language);


    const images =
        formatProjectGallery(project);


    const description = resolveText(

        translation?.description,

        project.description

    );


    return {

        ...baseProject,

        description,

        scopeOfWork: resolveText(

            translation?.scopeOfWork,

            project.scopeOfWork

        ),

        cover:

            baseProject.cover ??
            images[0] ??
            null,

        images,

        equipment:

            formatInstalledProducts(

                project.products,

                language

            ),

        seo: {

            title:

                baseProject.seo.title,

            description:

                resolveText(

                    translation?.metaDescription,

                    baseProject.shortDescription ??
                    description

                )

        },

        breadcrumbs: [

            {

                label: "Home",

                url: "/"

            },

            {

                label: "Projects",

                url: "/projects"

            },

            {

                label: baseProject.name,

                url: baseProject.url

            }

        ]

    };

}


// ==========================================
// GET RELATED PROJECTS
// ==========================================

export async function getRelatedProjects(

    slug,

    {

        limit = 4,

        language = "en"

    } = {},

    db = prisma

) {

    const current = await findPublicProject(

        slug,

        {

            id: true,

            sector: true

        },

        db

    );


    const related =
        await db.project.findMany({

            where: {

                ...publishedFilter,

                id: {

                    not: current.id

                },

                sector: current.sector

            },

            select:

                getProjectSelect(language),

            orderBy: [

                { isFeatured: "desc" },

                { displayOrder: "asc" },

                { id: "asc" }

            ],

            take: limit

        });


    // Fill remaining positions with projects
    // from other published sectors.

    if (related.length < limit) {

        const additional =
            await db.project.findMany({

                where: {

                    ...publishedFilter,

                    id: {

                        notIn: [

                            current.id,

                            ...related.map(
                                project => project.id
                            )

                        ]

                    }

                },

                select:

                    getProjectSelect(language),

                orderBy: [

                    { isFeatured: "desc" },

                    { displayOrder: "asc" },

                    { id: "asc" }

                ],

                take: limit - related.length

            });


        related.push(...additional);

    }


    return related.map(

        project => formatProject(

            project,

            language

        )

    );

}
