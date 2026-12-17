
import {

    prisma,

    connectDatabase,

    disconnectDatabase

} from "../../src/config/database.js";

import { env } from "../../src/config/env.js";

import { catalogueCategories } from "./catalogue.data.js";


// ==========================================
// SEED CONFIGURATION
// ==========================================

const summary = {

    categoriesCreated: 0,

    categoriesSkipped: 0,

    subcategoriesCreated: 0,

    subcategoriesSkipped: 0

};


// ==========================================
// ENVIRONMENT PROTECTION
// ==========================================

function verifyEnvironment() {

    if (env.NODE_ENV !== "development") {

        throw new Error(

            "Catalogue initialization is currently restricted to development."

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
// CATEGORY INITIALIZATION
// ==========================================

async function seedCategory(tx, categoryData) {

    const existingCategory =
        await tx.category.findUnique({

            where: {

                id: categoryData.id

            }

        });


    if (existingCategory) {

        summary.categoriesSkipped++;

        console.log(

            `[SKIP] Category: ${existingCategory.name}`

        );

        return existingCategory;

    }


    // Detect an existing slug belonging
    // to another database record.

    const conflictingCategory =
        await tx.category.findUnique({

            where: {

                slug: categoryData.slug

            }

        });


    if (conflictingCategory) {

        throw new Error(

            `Category slug conflict: ${categoryData.slug}. Existing records were not modified.`

        );

    }


    const category =
        await tx.category.create({

            data: {

                id: categoryData.id,

                name: categoryData.name,

                slug: categoryData.slug,

                description: categoryData.description,

                hasSubcategories:
                    categoryData.hasSubcategories,

                displayOrder:
                    categoryData.displayOrder,

                status: "DRAFT"

            }

        });


    summary.categoriesCreated++;

    console.log(

        `[CREATE] Category: ${category.name}`

    );


    return category;

}


// ==========================================
// SUBCATEGORY INITIALIZATION
// ==========================================

async function seedSubcategory(

    tx,

    category,

    subcategoryData

) {

    const existingSubcategory =
        await tx.subcategory.findUnique({

            where: {

                id: subcategoryData.id

            }

        });


    if (existingSubcategory) {

        summary.subcategoriesSkipped++;

        console.log(

            `    [SKIP] ${existingSubcategory.name}`

        );

        return existingSubcategory;

    }


    // Respect existing category settings.

    if (
        category.deletedAt ||
        category.status === "ARCHIVED" ||
        !category.hasSubcategories
    ) {

        summary.subcategoriesSkipped++;

        console.log(

            `    [SKIP] Parent category unavailable: ${subcategoryData.name}`

        );

        return null;

    }


    const conflictingSubcategory =
        await tx.subcategory.findUnique({

            where: {

                categoryId_slug: {

                    categoryId: category.id,

                    slug: subcategoryData.slug

                }

            }

        });


    if (conflictingSubcategory) {

        throw new Error(

            `Subcategory slug conflict: ${subcategoryData.slug}`

        );

    }


    const subcategory =
        await tx.subcategory.create({

            data: {

                id: subcategoryData.id,

                categoryId: category.id,

                name: subcategoryData.name,

                slug: subcategoryData.slug,

                description:
                    subcategoryData.description ?? null,

                displayOrder:
                    subcategoryData.displayOrder,

                status: "DRAFT"

            }

        });


    summary.subcategoriesCreated++;

    console.log(

        `    [CREATE] ${subcategory.name}`

    );


    return subcategory;

}


// ==========================================
// MAIN CATALOGUE TRANSACTION
// ==========================================

async function seedCatalogue() {

    await prisma.$transaction(

        async (tx) => {

            for (
                const categoryData
                of catalogueCategories
            ) {

                const category =
                    await seedCategory(

                        tx,

                        categoryData

                    );


                for (
                    const subcategoryData
                    of categoryData.subcategories
                ) {

                    await seedSubcategory(

                        tx,

                        category,

                        subcategoryData

                    );

                }

            }

        },

        {

            maxWait: 10000,

            timeout: 60000

        }

    );

}


// ==========================================
// FINAL DATABASE SUMMARY
// ==========================================

async function printDatabaseSummary() {

    const totalCategories =
        await prisma.category.count({

            where: {

                deletedAt: null

            }

        });


    const totalSubcategories =
        await prisma.subcategory.count({

            where: {

                deletedAt: null

            }

        });


    console.log(

        "\n=========================================="

    );

    console.log(

        "CATALOGUE INITIALIZATION SUMMARY"

    );

    console.log(

        "=========================================="

    );


    console.table({

        "Categories created":
            summary.categoriesCreated,

        "Categories skipped":
            summary.categoriesSkipped,

        "Subcategories created":
            summary.subcategoriesCreated,

        "Subcategories skipped":
            summary.subcategoriesSkipped,

        "Total non-deleted categories":
            totalCategories,

        "Total non-deleted subcategories":
            totalSubcategories

    });


    console.log(

        "Existing records were not overwritten."

    );

    console.log(

        "Catalogue initialization completed successfully.\n"

    );

}


// ==========================================
// EXECUTE SEED
// ==========================================

async function main() {

    console.log(

        "\nSUJAL PLAY INDUSTRIES"

    );

    console.log(

        "CATALOGUE DATA INITIALIZATION\n"

    );


    try {

        verifyEnvironment();

        await connectDatabase();

        console.log(

            "\nInitializing catalogue...\n"

        );


        await seedCatalogue();

        await printDatabaseSummary();

    } catch (error) {

        console.error(

            "\nCATALOGUE INITIALIZATION FAILED"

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
