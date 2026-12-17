
import {

    prisma,

    connectDatabase,

    disconnectDatabase

} from "../../src/config/database.js";

import { env } from "../../src/config/env.js";

import { catalogueCategories } from "./catalogue.data.js";

import {

    homepageSections,

    aboutSections,

    industries

} from "./content.data.js";


// ==========================================
// SEED SUMMARY
// ==========================================

const summary = {

    homepageSectionsCreated: 0,

    homepageSectionsSkipped: 0,

    homepageItemsCreated: 0,

    aboutSectionsCreated: 0,

    aboutSectionsSkipped: 0,

    aboutItemsCreated: 0,

    industriesCreated: 0,

    industriesSkipped: 0

};


// ==========================================
// ENVIRONMENT PROTECTION
// ==========================================

function verifyEnvironment() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Website content seeding is restricted to development."
        );

    }

    const url = new URL(env.DATABASE_URL);

    const expectedUsername =
        "spi_runtime.ilsltwhhbxmrrelxemsb";

    if (
        decodeURIComponent(url.username)
        !== expectedUsername
    ) {

        throw new Error(
            "Incorrect development database connection."
        );

    }

}


// ==========================================
// LOAD EXISTING CATALOGUE CATEGORIES
// ==========================================

async function loadCatalogueItems(tx) {

    const expectedIds = catalogueCategories.map(
        category => category.id
    );

    const categories = await tx.category.findMany({

        where: {

            id: {
                in: expectedIds
            },

            deletedAt: null

        },

        orderBy: {
            displayOrder: "asc"
        }

    });


    if (categories.length !== expectedIds.length) {

        throw new Error(
            "One or more initial categories are missing. Verify catalogue initialization before continuing."
        );

    }


    return categories.map(
        (category, index) => ({

            itemKey: `category-${category.id}`,

            categoryId: category.id,

            displayOrder: index + 1,

            isVisible: true

        })
    );

}


// ==========================================
// HOMEPAGE SEEDING
// ==========================================

async function seedHomepage(tx) {

    console.log("\nInitializing homepage sections...\n");


    for (const section of homepageSections) {

        const {

            items = [],

            useCatalogueCategories = false,

            ...sectionData

        } = section;


        const existing =
            await tx.homepageSection.findUnique({

                where: {

                    sectionKey: sectionData.sectionKey

                }

            });


        if (existing) {

            summary.homepageSectionsSkipped++;

            console.log(
                `[SKIP] Homepage: ${existing.sectionKey}`
            );

            continue;

        }


        const createdSection =
            await tx.homepageSection.create({

                data: {

                    ...sectionData,

                    status: "DRAFT",

                    isVisible: true

                }

            });


        summary.homepageSectionsCreated++;

        console.log(
            `[CREATE] Homepage: ${createdSection.sectionKey}`
        );


        let sectionItems = [...items];


        if (useCatalogueCategories) {

            const categoryItems =
                await loadCatalogueItems(tx);

            sectionItems.push(...categoryItems);

        }


        if (sectionItems.length > 0) {

            const result =
                await tx.homepageSectionItem.createMany({

                    data: sectionItems.map(item => ({

                        ...item,

                        sectionId: createdSection.id

                    }))

                });


            summary.homepageItemsCreated += result.count;

            console.log(
                `    Created ${result.count} section items.`
            );

        }

    }

}


// ==========================================
// ABOUT US SEEDING
// ==========================================

async function seedAbout(tx) {

    console.log("\nInitializing About Us sections...\n");


    for (const section of aboutSections) {

        const {

            items = [],

            ...sectionData

        } = section;


        const existing =
            await tx.aboutSection.findUnique({

                where: {

                    sectionKey: sectionData.sectionKey

                }

            });


        if (existing) {

            summary.aboutSectionsSkipped++;

            console.log(
                `[SKIP] About: ${existing.sectionKey}`
            );

            continue;

        }


        const createdSection =
            await tx.aboutSection.create({

                data: {

                    ...sectionData,

                    status: "DRAFT",

                    isVisible: true

                }

            });


        summary.aboutSectionsCreated++;

        console.log(
            `[CREATE] About: ${createdSection.sectionKey}`
        );


        if (items.length > 0) {

            const result =
                await tx.aboutSectionItem.createMany({

                    data: items.map(item => ({

                        ...item,

                        sectionId: createdSection.id

                    }))

                });


            summary.aboutItemsCreated += result.count;

            console.log(
                `    Created ${result.count} section items.`
            );

        }

    }

}


// ==========================================
// INDUSTRY SEEDING
// ==========================================

async function seedIndustries(tx) {

    console.log("\nInitializing industries...\n");


    for (const industry of industries) {

        const existing =
            await tx.industry.findUnique({

                where: {
                    id: industry.id
                }

            });


        if (existing) {

            summary.industriesSkipped++;

            console.log(
                `[SKIP] Industry: ${existing.name}`
            );

            continue;

        }


        const conflictingSlug =
            await tx.industry.findUnique({

                where: {
                    slug: industry.slug
                }

            });


        if (conflictingSlug) {

            throw new Error(
                `Industry slug conflict: ${industry.slug}`
            );

        }


        const createdIndustry =
            await tx.industry.create({

                data: {

                    ...industry,

                    status: "DRAFT"

                }

            });


        summary.industriesCreated++;

        console.log(
            `[CREATE] Industry: ${createdIndustry.name}`
        );

    }

}


// ==========================================
// CONTENT INITIALIZATION TRANSACTION
// ==========================================


async function seedContent() {

    const transactionOptions = {
        maxWait: 20000,
        timeout: 120000
    };

    // Initialize homepage content.
    await prisma.$transaction(
        async (tx) => {
            await seedHomepage(tx);
        },
        transactionOptions
    );

    console.log(
        "\nHomepage initialization committed successfully."
    );


    // Initialize About Us content.
    await prisma.$transaction(
        async (tx) => {
            await seedAbout(tx);
        },
        transactionOptions
    );

    console.log(
        "\nAbout Us initialization committed successfully."
    );


    // Initialize industries.
    await prisma.$transaction(
        async (tx) => {
            await seedIndustries(tx);
        },
        transactionOptions
    );

    console.log(
        "\nIndustry initialization committed successfully."
    );

}



// ==========================================
// DATABASE SUMMARY
// ==========================================

async function printSummary() {

    const [

        homepageCount,

        homepageItemCount,

        aboutCount,

        aboutItemCount,

        industryCount

    ] = await Promise.all([

        prisma.homepageSection.count(),

        prisma.homepageSectionItem.count(),

        prisma.aboutSection.count(),

        prisma.aboutSectionItem.count(),

        prisma.industry.count({
            where: {
                deletedAt: null
            }
        })

    ]);


    console.log(
        "\n=========================================="
    );

    console.log(
        "WEBSITE CONTENT INITIALIZATION SUMMARY"
    );

    console.log(
        "==========================================\n"
    );


    console.table(summary);


    console.log("\nCurrent database totals:");

    console.table({

        "Homepage sections": homepageCount,

        "Homepage items": homepageItemCount,

        "About Us sections": aboutCount,

        "About Us items": aboutItemCount,

        "Industries": industryCount

    });


    console.log(
        "\nExisting website content was not overwritten."
    );

    console.log(
        "Website content initialization completed successfully."
    );

}


// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {

    console.log(
        "\nSUJAL PLAY INDUSTRIES"
    );

    console.log(
        "WEBSITE CONTENT INITIALIZATION\n"
    );


    try {

        verifyEnvironment();

        await connectDatabase();

        await seedContent();

        await printSummary();

    } catch (error) {

        console.error(
            "\nCONTENT INITIALIZATION FAILED"
        );

        console.error(
            "Error code:",
            error.code || "N/A"
        );

        console.error(
            "Error message:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        await disconnectDatabase();

    }

}


main();
