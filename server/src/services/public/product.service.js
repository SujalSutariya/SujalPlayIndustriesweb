
import { ApiError } from "../../utils/ApiError.js";

import {
    publicMediaSelect,
    serializePublicMedia
} from "../../utils/publicMedia.js";




import { prisma } from "../../config/database.js";

import {
    getPagination,
    getPaginationMeta
} from "../../utils/pagination.js";


// ==========================================
// CONFIGURATION
// ==========================================

// Change to "featured" only if that is the
// actual field name in your Prisma Product model.

const FEATURED_FIELD = "isFeatured";


const languageMap = Object.freeze({
    en: "EN",
    hi: "HI",
    gu: "GU"
});


const publishedFilter = {
    status: "PUBLISHED",
    deletedAt: null
};


// ==========================================
// PRODUCT PUBLICATION PROTECTION
// ==========================================

function getPublicProductWhere() {

    return {

        ...publishedFilter,

        category: {
            is: {
                ...publishedFilter
            }
        },

        OR: [

            {
                subcategoryId: null
            },

            {
                subcategory: {
                    is: {
                        ...publishedFilter
                    }
                }
            }

        ]

    };

}


// ==========================================
// TRANSLATION SELECTORS
// ==========================================

function getTranslationQuery(language) {

    return {

        where: {

            language:
                languageMap[language] ?? "EN",

            status: "PUBLISHED"

        },

        take: 1,

        select: {

            name: true,

            description: true

        }

    };

}


function getProductTranslationQuery(language) {

    return {

        ...getTranslationQuery(language),

        select: {

            name: true,

            shortDescription: true,

            description: true,

            metaTitle: true,

            metaDescription: true

        }

    };

}


// ==========================================
// PUBLIC PRODUCT FIELD SELECTION
// ==========================================

function getProductSelect(language) {

    return {

        id: true,

        code: true,

        name: true,

        slug: true,

        shortDescription: true,

        description: true,

        displayOrder: true,

        createdAt: true,

        [FEATURED_FIELD]: true,
 specifications:{where:{key:"spi_product_badges_v3"},select:{key:true,value:true}},
        coverMedia: {
            select: publicMediaSelect
        },

        category: {

            select: {

                id: true,

                name: true,

                slug: true,

                translations:
                    getTranslationQuery(language)

            }

        },

        subcategory: {

            select: {

                id: true,

                name: true,

                slug: true,

                translations:
                    getTranslationQuery(language)

            }

        },

        translations:
            getProductTranslationQuery(language)

    };

}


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
// FORMAT RELATED CATEGORY
// ==========================================

function formatCategory(category, language) {

    if (!category) {
        return null;
    }

    const translation =
        getTranslation(category, language);

    return {

        id: category.id,

        name: resolveText(
            translation?.name,
            category.name
        ),

        slug: category.slug

    };

}


// ==========================================
// FORMAT PUBLIC PRODUCT
// ==========================================

function formatProduct(product, language) {

    const translation =
        getTranslation(product, language);


    const name = resolveText(

        translation?.name,

        product.name

    );


    const description = resolveText(

        translation?.description,

        product.description

    );


    const category =
        formatCategory(product.category, language);


    const subcategory =
        formatCategory(product.subcategory, language);


    return {

        id: product.id,

        code: product.code,

        name,

        slug: product.slug,

        shortDescription: resolveText(

            translation?.shortDescription,

            product.shortDescription

        ),

        description,

        category,

        subcategory,

        tags:(product.specifications||[]).find(x=>x.key==="spi_product_badges_v3")?.value.split("|").filter(Boolean)||[],
        featured: Boolean(
            product[FEATURED_FIELD]
        ),

        displayOrder:
            product.displayOrder,

        image: serializeProductImage(product.coverMedia),

        url:
            `/products/${category.slug}/${product.slug}`,

        requestedLanguage: language,

        seo: {

            title: resolveText(
                translation?.metaTitle,
                name
            ),

            description: resolveText(
                translation?.metaDescription,
                description
            )

        }

    };

}

function serializeProductImage(media) {

    if (
        !media ||
        media.type !== "IMAGE"
    ) {
        return null;
    }

    return serializePublicMedia(media);

}
// ==========================================
// PRODUCT SORTING
// ==========================================

function getProductOrderBy(sort) {

    const sorting = {

        "display-order": [
            { displayOrder: "asc" },
            { id: "asc" }
        ],

        "name-asc": [
            { name: "asc" },
            { id: "asc" }
        ],

        "name-desc": [
            { name: "desc" },
            { id: "asc" }
        ],

        "newest": [
            { createdAt: "desc" },
            { id: "asc" }
        ],

        "oldest": [
            { createdAt: "asc" },
            { id: "asc" }
        ]

    };

    return sorting[sort]
        ?? sorting["display-order"];

}


// ==========================================
// SEARCH FILTER
// ==========================================

function getSearchFilter(search, language) {

    if (!search?.trim()) {

        return null;

    }

    const term = search.trim();

    const contains = {
        contains: term,
        mode: "insensitive"
    };

    const conditions = [

        {
            name: contains
        },

        {
            code: contains
        },

        {
            shortDescription: contains
        },

        {
            description: contains
        }

    ];


    // Search published translations in the
    // requested language when applicable.

    if (language !== "en") {

        conditions.push({

            translations: {

                some: {

                    language: languageMap[language],

                    status: "PUBLISHED",

                    OR: [

                        {
                            name: contains
                        },

                        {
                            shortDescription: contains
                        },

                        {
                            description: contains
                        }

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
// BUILD PRODUCT FILTER
// ==========================================

function buildProductWhere(query) {

    const filters = [

        getPublicProductWhere()

    ];


    // Category filter

    if (query.category) {

        filters.push({

            category: {

                is: {

                    slug: query.category

                }

            }

        });

    }


    // Subcategory filter

    if (query.subcategory) {

        filters.push({

            subcategory: {

                is: {

                    slug: query.subcategory

                }

            }

        });

    }


    // Featured products filter

    if (typeof query.featured === "boolean") {

        filters.push({

            [FEATURED_FIELD]: query.featured

        });

    }


    // Search filter

    const searchFilter = getSearchFilter(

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
// GET PUBLIC PRODUCT LIST
// ==========================================

export async function getPublicProducts(query) {

    const {

        page,

        limit,

        sort,

        language

    } = query;


    const where = buildProductWhere(query);


    const {

        skip,

        take

    } = getPagination({

        page,

        limit

    });


    const [products, total] =
        await Promise.all([

            prisma.product.findMany({

                where,

                select:
                    getProductSelect(language),

                orderBy:
                    getProductOrderBy(sort),

                skip,

                take

            }),

            prisma.product.count({

                where

            })

        ]);


    return {

        data: products.map(

            product => formatProduct(
                product,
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
// GET FEATURED PRODUCTS
// ==========================================

export async function getFeaturedProducts({

    limit = 8,

    language = "en"

} = {}) {

    const products =
        await prisma.product.findMany({

            where: {

                AND: [

                    getPublicProductWhere(),

                    {
                        [FEATURED_FIELD]: true
                    }

                ]

            },

            select:
                getProductSelect(language),

            orderBy:
                getProductOrderBy("display-order"),

            take: limit

        });


    return products.map(

        product => formatProduct(

            product,

            language

        )

    );

}


// ==========================================
// PRODUCT DETAILS FIELD SELECTION
// ==========================================

function getProductDetailsSelect(language) {

    return {

        ...getProductSelect(language),

        categoryId: true,

        subcategoryId: true,

        publishedAt: true,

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

            orderBy: [

                { displayOrder: "asc" },

                { id: "asc" }

            ]

        },

        specifications: {

            where: {

                OR:[{isVisible:true},{key:"spi_product_badges_v3"}]

            },

            select: {

                id: true,

                key: true,

                label: true,

                value: true,

                unit: true,

                displayOrder: true

            },

            orderBy: [

                { displayOrder: "asc" },

                { id: "asc" }

            ]

        }

    };

}


// ==========================================
// FORMAT PRODUCT IMAGE GALLERY
// ==========================================

function formatProductGallery(product) {

    const gallery = [];

    const usedMediaIds = new Set();


    // Add the cover image first when available.

    const cover =
        serializeProductImage(product.coverMedia);

    if (cover) {

        gallery.push({

            ...cover,

            caption: product.media?.find(x=>x.media?.id===cover.id)?.caption||null,

            isCover: true

        });

        usedMediaIds.add(cover.id);

    }


    // Add additional product images.

    for (const item of product.media ?? []) {

        const media =
            serializeProductImage(item.media);

        if (!media) {

            continue;

        }


        // Avoid displaying duplicate images.

        if (usedMediaIds.has(media.id)) {

            continue;

        }


        gallery.push({

            ...media,

            caption: item.caption,

            isCover: false

        });

        usedMediaIds.add(media.id);

    }


    return gallery;

}


// ==========================================
// FORMAT PRODUCT SPECIFICATIONS
// ==========================================

function formatSpecifications(specifications = []) {

    return specifications.filter(x=>x.key!=="spi_product_badges_v3").map(specification => ({

        id: specification.id,

        key: specification.key,

        label: specification.label,

        value: specification.value,

        unit: specification.unit,

        displayOrder: specification.displayOrder,

        formattedValue: [

            specification.value,

            specification.unit

        ].filter(Boolean).join(" ")

    }));

}


// ==========================================
// FORMAT COMPLETE PRODUCT DETAILS
// ==========================================

function formatProductDetails(product, language) {

    const baseProduct =
        formatProduct(product, language);

    const gallery =
        formatProductGallery(product);


    return {

        ...baseProduct,

        image:

            baseProduct.image ||

            gallery[0] ||

            null,

        images: gallery,

        specifications:

            formatSpecifications(

                product.specifications

            ),

        publishedAt:

            product.publishedAt,

        enquiry: {

            productId: product.id,

            productCode: product.code,

            productName: baseProduct.name,

            minimumQuantity: 1

        },

        breadcrumbs: [

            {

                label: "Home",

                url: "/"

            },

            {

                label: "Products",

                url: "/products"

            },

            {

                label: baseProduct.category.name,

                url:

                    `/products/${product.category.slug}`

            },

            ...(baseProduct.subcategory

                ? [{

                    label:

                        baseProduct.subcategory.name,

                    url:

                        `/products/${product.category.slug}?collection=${product.subcategory.slug}`

                }]

                : []

            ),

            {

                label: baseProduct.name,

                url: baseProduct.url

            }

        ]

    };

}


// ==========================================
// FIND A PUBLISHED PRODUCT
// ==========================================

async function findPublicProduct(
    categorySlug,
    productSlug,
    select,
    db = prisma
) {

    const product =
        await db.product.findFirst({

            where: {

                AND: [

                    getPublicProductWhere(),

                    {

                        slug: productSlug,

                        category: {

                            is: {

                                slug: categorySlug

                            }

                        }

                    }

                ]

            },

            select

        });


    if (!product) {

        throw ApiError.notFound(

            "The requested product was not found."

        );

    }


    return product;

}


// ==========================================
// GET PUBLIC PRODUCT DETAILS
// ==========================================

export async function getPublicProductDetails(

    categorySlug,

    productSlug,

    language = "en",

    db = prisma

) {

    const product = await findPublicProduct(

        categorySlug,

        productSlug,

        getProductDetailsSelect(language),

        db

    );


    return formatProductDetails(

        product,

        language

    );

}


// ==========================================
// GET RELATED PRODUCTS
// ==========================================

export async function getRelatedProducts(

    categorySlug,

    productSlug,

    {

        limit = 4,

        language = "en"

    } = {},

    db = prisma

) {

    const currentProduct =
        await findPublicProduct(

            categorySlug,

            productSlug,

            {

                id: true,

                categoryId: true,

                subcategoryId: true

            },

            db

        );


    const related = [];


    // PRIORITY 1:
    // Products from the same subcategory.

    if (currentProduct.subcategoryId) {

        const sameSubcategoryProducts =
            await db.product.findMany({

                where: {

                    AND: [

                        getPublicProductWhere(),

                        {

                            id: {

                                not: currentProduct.id

                            },

                            categoryId:

                                currentProduct.categoryId,

                            subcategoryId:

                                currentProduct.subcategoryId

                        }

                    ]

                },

                select:

                    getProductSelect(language),

                orderBy: [

                    { isFeatured: "desc" },

                    { displayOrder: "asc" },

                    { id: "asc" }

                ],

                take: limit

            });


        related.push(...sameSubcategoryProducts);

    }


    // PRIORITY 2:
    // Fill remaining positions with products
    // from the same category.

    if (related.length < limit) {

        const excludedIds = [

            currentProduct.id,

            ...related.map(product => product.id)

        ];


        const sameCategoryProducts =
            await db.product.findMany({

                where: {

                    AND: [

                        getPublicProductWhere(),

                        {

                            id: {

                                notIn: excludedIds

                            },

                            categoryId:

                                currentProduct.categoryId

                        }

                    ]

                },

                select:

                    getProductSelect(language),

                orderBy: [

                    { isFeatured: "desc" },

                    { displayOrder: "asc" },

                    { id: "asc" }

                ],

                take:

                    limit - related.length

            });


        related.push(...sameCategoryProducts);

    }


    return related.map(

        product => formatProduct(

            product,

            language

        )

    );

}
