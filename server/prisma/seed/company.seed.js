
import {

    prisma,

    connectDatabase,

    disconnectDatabase

} from "../../src/config/database.js";

import { env } from "../../src/config/env.js";

import {

    companySettings,

    companyDocuments,

    websiteSeoPages

} from "./company.data.js";


// ==========================================
// INITIALIZATION SUMMARY
// ==========================================

const summary = {

    settingsCreated: 0,

    settingsSkipped: 0,

    documentsCreated: 0,

    documentsSkipped: 0,

    seoCreated: 0,

    seoSkipped: 0

};


// ==========================================
// ENVIRONMENT PROTECTION
// ==========================================

function verifyEnvironment() {

    if (env.NODE_ENV !== "development") {

        throw new Error(

            "Company initialization is restricted to development."

        );

    }

    const url = new URL(env.DATABASE_URL);

    if (

        decodeURIComponent(url.username)

        !== "spi_runtime.ilsltwhhbxmrrelxemsb"

    ) {

        throw new Error(

            "Incorrect development database connection."

        );

    }

}


// ==========================================
// GLOBAL COMPANY SETTINGS
// ==========================================

async function seedCompanySettings(tx) {

    const existing = await tx.companySettings.findUnique({

        where: {

            id: "main"

        }

    });


    if (existing) {

        summary.settingsSkipped++;

        console.log(

            "[SKIP] Company settings already exist."

        );

        return;

    }


    await tx.companySettings.create({

        data: companySettings

    });


    summary.settingsCreated++;

    console.log(

        "[CREATE] Global company settings"

    );

}


// ==========================================
// COMPANY DOCUMENTS
// ==========================================

async function seedDocuments(tx) {

    for (const document of companyDocuments) {

        const existing = await tx.document.findUnique({

            where: {

                type: document.type

            }

        });


        if (existing) {

            summary.documentsSkipped++;

            console.log(

                `[SKIP] Document: ${existing.title}`

            );

            continue;

        }


        await tx.document.create({

            data: document

        });


        summary.documentsCreated++;

        console.log(

            `[CREATE] Document: ${document.title}`

        );

    }

}


// ==========================================
// WEBSITE SEO SETTINGS
// ==========================================

async function seedSeoPages(tx) {

    for (const page of websiteSeoPages) {

        const existing = await tx.seoPage.findUnique({

            where: {

                pageKey: page.pageKey

            }

        });


        if (existing) {

            summary.seoSkipped++;

            console.log(

                `[SKIP] SEO page: ${existing.pageKey}`

            );

            continue;

        }


        const conflictingPath =
            await tx.seoPage.findUnique({

                where: {

                    pagePath: page.pagePath

                }

            });


        if (conflictingPath) {

            throw new Error(

                `SEO path conflict: ${page.pagePath}`

            );

        }


        await tx.seoPage.create({

            data: {

                ...page,

                ogTitle: page.metaTitle,

                ogDescription: page.metaDescription

            }

        });


        summary.seoCreated++;

        console.log(

            `[CREATE] SEO page: ${page.pageKey}`

        );

    }

}


// ==========================================
// MAIN INITIALIZATION TRANSACTION
// ==========================================

async function seedCompany() {

    await prisma.$transaction(

        async (tx) => {

            await seedCompanySettings(tx);

            await seedDocuments(tx);

            await seedSeoPages(tx);

        },

        {

            maxWait: 10000,

            timeout: 60000

        }

    );

}


// ==========================================
// PRINT RESULTS
// ==========================================

async function printSummary() {

    const company = await prisma.companySettings.findUnique({

        where: {

            id: "main"

        },

        select: {

            companyName: true,

            tagline: true,

            motto: true,

            establishedYear: true,

            proprietorName: true

        }

    });


    console.log(

        "\n=========================================="

    );

    console.log(

        "COMPANY INITIALIZATION SUMMARY"

    );

    console.log(

        "=========================================="

    );


    console.table(summary);


    console.log("\nCompany information:");

    console.table(company);


    console.log(

        "\nExisting records were not overwritten."

    );

    console.log(

        "Company initialization completed successfully."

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

        "COMPANY SETTINGS INITIALIZATION\n"

    );


    try {

        verifyEnvironment();

        await connectDatabase();

        await seedCompany();

        await printSummary();

    } catch (error) {

        console.error(

            "\nCOMPANY INITIALIZATION FAILED"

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
