
import { randomUUID } from "node:crypto";

import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";


// ==========================================
// ENQUIRY TYPE MAPPING
// ==========================================

const ENQUIRY_TYPE_MAP = Object.freeze({

    general: "GENERAL",

    "single-product": "PRODUCT_QUOTATION",

    "multi-product": "MULTIPLE_PRODUCTS",

    "new-project": "NEW_PROJECT",

    "customized-equipment": "CUSTOMIZED_EQUIPMENT",

    "installation-support": "INSTALLATION_SUPPORT",

    "after-sales-support": "AFTER_SALES_SUPPORT",

    other: "OTHER"

});


// ==========================================
// CONSENT VERSION
// ==========================================

// Update when the website contact consent
// wording changes.

const CONSENT_VERSION = "website-contact-v1";


// ==========================================
// PUBLIC PRODUCT PROTECTION
// ==========================================

const publishedFilter = {

    status: "PUBLISHED",

    deletedAt: null

};


const publicProductWhere = {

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
// GENERATE ENQUIRY REFERENCE
// ==========================================

function generateEnquiryNumber() {

    const date = new Intl.DateTimeFormat(
        "en-GB",
        {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }
    )
        .format(new Date())
        .split("/")
        .reverse()
        .join("");


    const uniquePart = randomUUID()

        .replace(/-/g, "")

        .toUpperCase();


    return `SPI-${date}-${uniquePart}`;

}


// ==========================================
// VERIFY SELECTED PRODUCTS
// ==========================================

async function loadEnquiryProducts(tx, items) {

    if (items.length === 0) {

        return [];

    }


    const productIds = items.map(

        item => item.productId.toLowerCase()

    );


    const products = await tx.product.findMany({

        where: {

            AND: [

                publicProductWhere,

                {

                    id: {
                        in: productIds
                    }

                }

            ]

        },

        select: {

            id: true,

            code: true,

            name: true,

            category: {

                select: {

                    name: true

                }

            },

            subcategory: {

                select: {

                    name: true

                }

            }

        }

    });


    const productMap = new Map(

        products.map(product => [

            product.id.toLowerCase(),

            product

        ])

    );


    return items.map((item, index) => {

        const product = productMap.get(

            item.productId.toLowerCase()

        );


        if (!product) {

            throw ApiError.notFound(

                "One or more selected products are no longer available. Please update your selection."

            );

        }


        return {

            productId: product.id,

            productName: product.name,

            productCode: product.code,

            categoryName:

                product.category.name.slice(0, 150),

            subcategoryName:

                product.subcategory?.name.slice(0, 150) ?? null,

            quantity: item.quantity,

            displayOrder: index

        };

    });

}


// ==========================================
// TRANSACTIONAL ENQUIRY CREATION
// ==========================================

export async function persistEnquiry(tx, data) {

    const submissionKey =
        data.submissionId.toLowerCase();


    // Prevent repeated submission.

    const existing = await tx.enquiry.findUnique({

        where: {

            submissionKey

        },

        select: {

            id: true

        }

    });


    if (existing) {

        return {

            duplicate: true

        };

    }


    // Verify all product information before
    // creating the main enquiry.

    const snapshots =
        await loadEnquiryProducts(

            tx,

            data.items

        );


    // Create the primary enquiry record.

    const enquiry = await tx.enquiry.create({

        data: {

            enquiryNumber:
                generateEnquiryNumber(),

            submissionKey,

            customerName:
                data.customerName,

            organization:
                data.organization ?? null,

            designation:
                data.designation ?? null,

            phone:
                data.phone,

            email:
                data.email ?? null,

            installationLocation:
                data.installationLocation ?? null,

            city:
                data.city,

            state:
                data.state ?? null,

            postalCode:
                data.postalCode ?? null,

            country:
                data.country,

            type:
                ENQUIRY_TYPE_MAP[data.enquiryType],

            source:
                "WEBSITE",

            projectType:
                data.projectType ?? null,

            requirements:
                data.requirements ?? null,

            preferredContactMethod:

                data.preferredContactMethod ?? null,

            language:
                data.language ?? "en",

            consentAt:
                new Date(),

            consentVersion:
                CONSENT_VERSION,

            status:
                "NEW",

            priority:
                "NORMAL"

        },

        select: {

            id: true,

            enquiryNumber: true,

            createdAt: true

        }

    });


    // Create all historical product snapshots.

    if (snapshots.length > 0) {

        await tx.enquiryItem.createMany({

            data: snapshots.map(item => ({

                ...item,

                enquiryId: enquiry.id

            }))

        });

    }


    return {

        duplicate: false,

        enquiryNumber:
            enquiry.enquiryNumber,

        submittedAt:
            enquiry.createdAt.toISOString(),

        enquiryType:
            data.enquiryType,

        productCount:
            snapshots.length,

        totalQuantity:

            snapshots.reduce(

                (total, item) =>
                    total + item.quantity,

                0

            )

    };

}


// ==========================================
// PUBLIC ENQUIRY SUBMISSION
// ==========================================

export async function createPublicEnquiry(data) {

    try {

        return await prisma.$transaction(

            tx => persistEnquiry(tx, data),

            {

                maxWait: 10000,

                timeout: 30000

            }

        );

    } catch (error) {

        // Protect against simultaneous requests
        // using the same submission key.

        if (error.code === "P2002") {

            const existing =
                await prisma.enquiry.findUnique({

                    where: {

                        submissionKey:

                            data.submissionId.toLowerCase()

                    },

                    select: {

                        id: true

                    }

                });


            if (existing) {

                return {

                    duplicate: true

                };

            }

        }


        throw error;

    }

}
