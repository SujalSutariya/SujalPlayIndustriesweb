
import assert from "node:assert/strict";

import {
    prisma,
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import {
    verifySeedEnvironment
} from "../prisma/seed/seed.guard.js";

import {
    catalogueCategories
} from "../prisma/seed/catalogue.data.js";

import {
    companyDocuments,
    websiteSeoPages
} from "../prisma/seed/company.data.js";

import {
    homepageSections,
    aboutSections,
    industries
} from "../prisma/seed/content.data.js";


// ==========================================
// VERIFICATION RESULTS
// ==========================================

let passed = 0;

function pass(message) {

    passed++;

    console.log(
        `[PASS ${passed}] ${message}`
    );

}


// ==========================================
// VERIFY DATABASE ROLE
// ==========================================

async function verifyRuntimeRole() {

    const result = await prisma.$queryRaw`
        SELECT current_user::text AS role
    `;

    assert.equal(
        result[0]?.role,
        "spi_runtime"
    );

    pass("Restricted runtime role verified");

}


// ==========================================
// VERIFY CATALOGUE
// ==========================================

async function verifyCatalogue() {

    const categories = await prisma.category.findMany({

        where: {
            id: {
                in: catalogueCategories.map(
                    category => category.id
                )
            }
        },

        include: {
            subcategories: true
        }

    });


    for (const expected of catalogueCategories) {

        const category = categories.find(
            record => record.id === expected.id
        );

        assert.ok(
            category,
            `Missing initial category: ${expected.name}`
        );

        for (const subcategory of expected.subcategories) {

            const exists = category.subcategories.some(
                item => item.id === subcategory.id
            );

            assert.ok(
                exists,
                `Missing initial subcategory: ${subcategory.name}`
            );

        }

    }

    pass("All six initial categories exist");

    pass("All seven initial subcategories exist");

}


// ==========================================
// VERIFY COMPANY SETTINGS
// ==========================================

async function verifyCompany() {

    const settings =
        await prisma.companySettings.findUnique({

            where: {
                id: "main"
            }

        });

    assert.ok(
        settings,
        "Company settings record is missing."
    );

    assert.ok(
        settings.companyName.trim(),
        "Company name is empty."
    );

    assert.ok(
        settings.tagline.trim(),
        "Company tagline is empty."
    );

    pass("Global company settings exist");


    console.log(
        `    Company: ${settings.companyName}`
    );

    console.log(
        `    Tagline: ${settings.tagline}`
    );

    console.log(
        `    Motto: ${settings.motto}`
    );

}


// ==========================================
// VERIFY COMPANY DOCUMENTS
// ==========================================

async function verifyDocuments() {

    const documents = await prisma.document.findMany({

        select: {
            type: true
        }

    });

    for (const expected of companyDocuments) {

        assert.ok(

            documents.some(
                record => record.type === expected.type
            ),

            `Missing document: ${expected.type}`

        );

    }

    pass("Required company document records exist");

}


// ==========================================
// VERIFY SEO PAGES
// ==========================================

async function verifySeo() {

    const pages = await prisma.seoPage.findMany({

        select: {
            pageKey: true
        }

    });

    for (const expected of websiteSeoPages) {

        assert.ok(

            pages.some(
                page => page.pageKey === expected.pageKey
            ),

            `Missing SEO page: ${expected.pageKey}`

        );

    }

    pass("All six initial SEO page records exist");

}


// ==========================================
// VERIFY HOMEPAGE CONTENT
// ==========================================

async function verifyHomepage() {

    const sections =
        await prisma.homepageSection.findMany({

            select: {
                sectionKey: true,
                type: true
            }

        });

    for (const expected of homepageSections) {

        assert.ok(

            sections.some(
                section =>
                    section.sectionKey === expected.sectionKey &&
                    section.type === expected.type
            ),

            `Missing homepage section: ${expected.sectionKey}`

        );

    }

    pass("All eleven homepage sections exist");

}


// ==========================================
// VERIFY ABOUT US CONTENT
// ==========================================

async function verifyAbout() {

    const sections =
        await prisma.aboutSection.findMany({

            select: {
                sectionKey: true,
                type: true
            }

        });

    for (const expected of aboutSections) {

        assert.ok(

            sections.some(
                section =>
                    section.sectionKey === expected.sectionKey &&
                    section.type === expected.type
            ),

            `Missing About Us section: ${expected.sectionKey}`

        );

    }

    pass("All twelve About Us sections exist");

}


// ==========================================
// VERIFY INDUSTRIES
// ==========================================

async function verifyIndustries() {

    const records = await prisma.industry.findMany({

        select: {
            id: true
        }

    });

    for (const expected of industries) {

        assert.ok(

            records.some(
                industry => industry.id === expected.id
            ),

            `Missing industry: ${expected.name}`

        );

    }

    pass("All seven initial industry records exist");

}


// ==========================================
// VERIFY DATABASE PERMISSIONS
// ==========================================

async function verifyPermissions() {

    const result = await prisma.$queryRaw`

        SELECT

            has_schema_privilege(
                current_user,
                'public',
                'CREATE'
            ) AS can_create_tables,

            has_table_privilege(
                current_user,
                'public.products',
                'DELETE'
            ) AS can_delete_products,

            has_table_privilege(
                current_user,
                'public.audit_logs',
                'UPDATE'
            ) AS can_modify_audit_logs,

            has_table_privilege(
                current_user,
                'public.products',
                'SELECT'
            ) AS can_read_products

    `;

    const permissions = result[0];

    assert.equal(
        permissions.can_create_tables,
        false
    );

    assert.equal(
        permissions.can_delete_products,
        false
    );

    assert.equal(
        permissions.can_modify_audit_logs,
        false
    );

    assert.equal(
        permissions.can_read_products,
        true
    );

    pass("Database runtime permissions verified");

}


// ==========================================
// DATABASE RECORD COUNTS
// ==========================================

async function printDatabaseSummary() {

    const totals = {};

    const models = [

        ["Categories", prisma.category],

        ["Subcategories", prisma.subcategory],

        ["Company settings", prisma.companySettings],

        ["Documents", prisma.document],

        ["SEO pages", prisma.seoPage],

        ["Homepage sections", prisma.homepageSection],

        ["Homepage items", prisma.homepageSectionItem],

        ["About Us sections", prisma.aboutSection],

        ["About Us items", prisma.aboutSectionItem],

        ["Industries", prisma.industry]

    ];

    for (const [label, model] of models) {

        totals[label] = await model.count();

    }

    const totalRecords = Object.values(totals).reduce(
        (sum, count) => sum + count,
        0
    );

    console.log("\nDATABASE RECORD SUMMARY\n");

    console.table(totals);

    console.log(
        `Total initialization-table records: ${totalRecords}`
    );

    console.log(
        "This verification did not modify any records."
    );

}


// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {

    console.log(
        "\n=========================================="
    );

    console.log("SUJAL PLAY INDUSTRIES");

    console.log("FINAL DATABASE VERIFICATION");

    console.log(
        "==========================================\n"
    );

    try {

        verifySeedEnvironment();

        await connectDatabase();

        await verifyRuntimeRole();

        await verifyCatalogue();

        await verifyCompany();

        await verifyDocuments();

        await verifySeo();

        await verifyHomepage();

        await verifyAbout();

        await verifyIndustries();

        await verifyPermissions();

        await printDatabaseSummary();

        console.log(
            "\n=========================================="
        );

        console.log(
            `SUCCESS: ${passed} verification checks passed.`
        );

        console.log(
            "Database initialization verified successfully."
        );

        console.log(
            "==========================================\n"
        );

    } catch (error) {

        console.error(
            "\nDATABASE VERIFICATION FAILED"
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
