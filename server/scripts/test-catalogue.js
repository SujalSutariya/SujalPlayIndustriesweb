
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import {

    prisma,

    connectDatabase,

    disconnectDatabase

} from "../src/config/database.js";

import {

    verifySeedEnvironment

} from "../prisma/seed/seed.guard.js";

import {

    getPublicProductDetails,

    getRelatedProducts

} from "../src/services/public/product.service.js";


// ==========================================
// TEST CONFIGURATION
// ==========================================

const testId = `spi-catalogue-test-${randomUUID()}`;

const rollbackSignal =
    new Error("INTENTIONAL_TEST_ROLLBACK");

let passed = 0;


function pass(message) {

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


// ==========================================
// VERIFY NOT FOUND PROTECTION
// ==========================================

async function expectNotFound(operation) {

    await assert.rejects(

        operation,

        error =>

            error.statusCode === 404 &&

            error.code === "NOT_FOUND"

    );

}


// ==========================================
// CATALOGUE TEST TRANSACTION
// ==========================================

async function runCatalogueTests() {

    try {

        await prisma.$transaction(

            async tx => {

                // Create a temporary category.

                const category =
                    await tx.category.create({

                        data: {

                            name:

                                "Temporary Catalogue Category",

                            slug: testId,

                            hasSubcategories: true,

                            status: "PUBLISHED"

                        }

                    });


                // Create a temporary subcategory.

                const subcategory =
                    await tx.subcategory.create({

                        data: {

                            categoryId: category.id,

                            name:

                                "Temporary Collection",

                            slug: `${testId}-collection`,

                            status: "PUBLISHED"

                        }

                    });


                // Create products in different states.

                async function createProduct(
                    suffix,
                    status,
                    options = {}
                ) {

                    return tx.product.create({

                        data: {

                            code:

                                `${testId}-${suffix}`,

                            name:

                                `Temporary Product ${suffix}`,

                            slug:

                                `${testId}-${suffix}`,

                            categoryId:

                                category.id,

                            subcategoryId:

                                subcategory.id,

                            shortDescription:

                                "Temporary integration test.",

                            description:

                                "Not actual business equipment.",

                            status,

                            ...options

                        }

                    });

                }


                const mainProduct =
                    await createProduct(

                        "main",

                        "PUBLISHED"

                    );


                const relatedProduct =
                    await createProduct(

                        "related",

                        "PUBLISHED",

                        {

                            isFeatured: true

                        }

                    );


                const draftProduct =
                    await createProduct(

                        "draft",

                        "DRAFT"

                    );


                const deletedProduct =
                    await createProduct(

                        "deleted",

                        "PUBLISHED",

                        {

                            deletedAt: new Date()

                        }

                    );


                // Create visible and hidden specifications.

                await tx.productSpecification.createMany({

                    data: [

                        {

                            productId: mainProduct.id,

                            key: "visible-spec",

                            label: "Test Specification",

                            value: "100",

                            unit: "mm",

                            isVisible: true,

                            displayOrder: 1

                        },

                        {

                            productId: mainProduct.id,

                            key: "hidden-spec",

                            label: "Hidden Specification",

                            value: "Internal information",

                            isVisible: false,

                            displayOrder: 2

                        }

                    ]

                });


                // TEST 1: Published product details.

                const details =
                    await getPublicProductDetails(

                        category.slug,

                        mainProduct.slug,

                        "en",

                        tx

                    );


                assert.equal(

                    details.id,

                    mainProduct.id

                );

                pass("Published product details retrieved");


                // TEST 2: Product relationships.

                assert.equal(

                    details.category.id,

                    category.id

                );

                assert.equal(

                    details.subcategory.id,

                    subcategory.id

                );

                pass("Category and subcategory relationships");


                // TEST 3: Visible specifications only.

                assert.equal(

                    details.specifications.length,

                    1

                );

                assert.equal(

                    details.specifications[0].formattedValue,

                    "100 mm"

                );

                pass("Specification visibility and formatting");


                // TEST 4: Missing images handled safely.

                assert.equal(

                    details.image,

                    null

                );

                assert.deepEqual(

                    details.images,

                    []

                );

                pass("Missing product images handled");


                // TEST 5: Enquiry information.

                assert.equal(

                    details.enquiry.productId,

                    mainProduct.id

                );

                assert.equal(

                    details.enquiry.productCode,

                    mainProduct.code

                );

                pass("Product enquiry information");


                // TEST 6: Related products.

                const related =
                    await getRelatedProducts(

                        category.slug,

                        mainProduct.slug,

                        {

                            limit: 4,

                            language: "en"

                        },

                        tx

                    );


                assert.deepEqual(

                    related.map(product => product.id),

                    [relatedProduct.id]

                );

                pass("Related products exclude unavailable records");


                // TEST 7: Translation fallback.

                const hindiDetails =
                    await getPublicProductDetails(

                        category.slug,

                        mainProduct.slug,

                        "hi",

                        tx

                    );


                assert.equal(

                    hindiDetails.name,

                    mainProduct.name

                );

                pass("English language fallback");


                // TEST 8: Draft protection.

                await expectNotFound(() =>

                    getPublicProductDetails(

                        category.slug,

                        draftProduct.slug,

                        "en",

                        tx

                    )

                );

                pass("Draft product hidden");


                // TEST 9: Soft deletion protection.

                await expectNotFound(() =>

                    getPublicProductDetails(

                        category.slug,

                        deletedProduct.slug,

                        "en",

                        tx

                    )

                );

                pass("Soft-deleted product hidden");


                // TEST 10: Parent subcategory protection.

                await tx.subcategory.update({

                    where: {

                        id: subcategory.id

                    },

                    data: {

                        status: "DRAFT"

                    }

                });


                await expectNotFound(() =>

                    getPublicProductDetails(

                        category.slug,

                        mainProduct.slug,

                        "en",

                        tx

                    )

                );

                pass("Product hidden under unavailable subcategory");


                // Restore subcategory for next test.

                await tx.subcategory.update({

                    where: {

                        id: subcategory.id

                    },

                    data: {

                        status: "PUBLISHED"

                    }

                });


                // TEST 11: Parent category protection.

                await tx.category.update({

                    where: {

                        id: category.id

                    },

                    data: {

                        status: "DRAFT"

                    }

                });


                await expectNotFound(() =>

                    getPublicProductDetails(

                        category.slug,

                        mainProduct.slug,

                        "en",

                        tx

                    )

                );

                pass("Product hidden under unavailable category");


                // Roll back every temporary record.

                throw rollbackSignal;

            },

            {

                maxWait: 20000,

                timeout: 120000

            }

        );


        throw new Error(

            "Expected test transaction rollback did not occur."

        );

    } catch (error) {

        if (error !== rollbackSignal) {

            throw error;

        }

    }


    // TEST 12: Verify rollback.

    const remainingCategory =
        await prisma.category.findUnique({

            where: {

                slug: testId

            }

        });


    const remainingProducts =
        await prisma.product.count({

            where: {

                code: {

                    startsWith: testId

                }

            }

        });


    assert.equal(

        remainingCategory,

        null

    );

    assert.equal(

        remainingProducts,

        0

    );

    pass("All temporary test records rolled back");

}


// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {

    console.log(

        "\nSPI PRODUCT CATALOGUE INTEGRATION TESTS\n"

    );


    try {

        verifySeedEnvironment();

        await connectDatabase();

        await runCatalogueTests();


        console.log(

            `\nSUCCESS: ${passed} catalogue tests passed.`

        );

        console.log(

            "No temporary test records were retained."

        );

    } catch (error) {

        console.error(

            "\nCATALOGUE TEST FAILED"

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
