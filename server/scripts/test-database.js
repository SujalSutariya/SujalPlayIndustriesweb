
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import {
    prisma,
    pool,
    connectDatabase,
    disconnectDatabase
} from "../src/config/database.js";

import { env } from "../src/config/env.js";


// ==========================================
// TEST CONFIGURATION
// ==========================================

const testId = `spi-test-${randomUUID()}`;

const productCode = testId.toUpperCase();

const rollbackSignal = new Error(
    "INTENTIONAL_TEST_ROLLBACK"
);

let passed = 0;


// ==========================================
// TEST RESULT LOGGER
// ==========================================

function pass(message) {

    passed++;

    console.log(
        `[PASS ${passed}] ${message}`
    );

}


// ==========================================
// DEVELOPMENT ENVIRONMENT PROTECTION
// ==========================================

function verifyEnvironment() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Database tests are allowed only in development."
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
            "This script must use the SPI development database."
        );

    }

}


// ==========================================
// PRISMA CRUD AND ROLLBACK TESTS
// ==========================================

async function testPrismaOperations() {

    try {

        await prisma.$transaction(
            async (tx) => {

                // TEST 1: CREATE CATEGORY

                const category =
                    await tx.category.create({

                        data: {

                            name: "Temporary Test Category",

                            slug: testId,

                            description:
                                "Temporary database test record",

                            hasSubcategories: true,

                            status: "DRAFT"

                        }

                    });


                assert.ok(category.id);

                assert.equal(
                    category.status,
                    "DRAFT"
                );

                pass("Category creation");


                // TEST 2: CREATE SUBCATEGORY

                const subcategory =
                    await tx.subcategory.create({

                        data: {

                            categoryId: category.id,

                            name: "Temporary Test Collection",

                            slug: testId,

                            status: "DRAFT"

                        }

                    });


                assert.ok(subcategory.id);

                pass("Subcategory creation");


                // TEST 3: CREATE PRODUCT

                const product =
                    await tx.product.create({

                        data: {

                            code: productCode,

                            name: "Temporary Test Product",

                            slug: testId,

                            categoryId: category.id,

                            subcategoryId: subcategory.id,

                            shortDescription:
                                "Temporary test product",

                            status: "DRAFT"

                        }

                    });


                assert.ok(product.id);

                assert.equal(
                    product.version,
                    1
                );

                pass("Product creation");


                // TEST 4: READ PRODUCT RELATIONSHIPS

                const retrievedProduct =
                    await tx.product.findUnique({

                        where: {

                            id: product.id

                        },

                        include: {

                            category: true,

                            subcategory: true

                        }

                    });


                assert.equal(
                    retrievedProduct.category.id,
                    category.id
                );

                assert.equal(
                    retrievedProduct.subcategory.id,
                    subcategory.id
                );

                pass("Product and relationship retrieval");


                // TEST 5: UPDATE PRODUCT

                const updatedProduct =
                    await tx.product.update({

                        where: {

                            id: product.id

                        },

                        data: {

                            name: "Updated Temporary Product",

                            version: {

                                increment: 1

                            }

                        }

                    });


                assert.equal(
                    updatedProduct.name,
                    "Updated Temporary Product"
                );

                assert.equal(
                    updatedProduct.version,
                    2
                );

                pass("Product update and version increment");


                // TEST 6: CONCURRENT EDITING PROTECTION

                const outdatedUpdate =
                    await tx.product.updateMany({

                        where: {

                            id: product.id,

                            version: 1

                        },

                        data: {

                            name: "Outdated Update",

                            version: {

                                increment: 1

                            }

                        }

                    });


                assert.equal(
                    outdatedUpdate.count,
                    0
                );

                pass("Outdated version update rejected");


                // TEST 7: PRODUCT SPECIFICATION

                const specification =
                    await tx.productSpecification.create({

                        data: {

                            productId: product.id,

                            key: "test-material",

                            label: "Material",

                            value: "Temporary test value"

                        }

                    });


                assert.ok(specification.id);

                pass("Custom product specification creation");


                // TEST 8: DELETE REPLACEABLE RECORD

                await tx.productSpecification.delete({

                    where: {

                        id: specification.id

                    }

                });


                const removedSpecification =
                    await tx.productSpecification.findUnique({

                        where: {

                            id: specification.id

                        }

                    });


                assert.equal(
                    removedSpecification,
                    null
                );

                pass("Permitted specification deletion");


                // TEST 9: SOFT DELETE PRODUCT

                await tx.product.update({

                    where: {

                        id: product.id

                    },

                    data: {

                        deletedAt: new Date(),

                        version: {

                            increment: 1

                        }

                    }

                });


                const hiddenProduct =
                    await tx.product.findFirst({

                        where: {

                            id: product.id,

                            deletedAt: null

                        }

                    });


                assert.equal(
                    hiddenProduct,
                    null
                );

                pass("Product soft deletion");


                // TEST 10: RESTORE PRODUCT

                const restoredProduct =
                    await tx.product.update({

                        where: {

                            id: product.id

                        },

                        data: {

                            deletedAt: null,

                            version: {

                                increment: 1

                            }

                        }

                    });


                assert.equal(
                    restoredProduct.deletedAt,
                    null
                );

                pass("Soft-deleted product restoration");


                // TEST 11: HIDE DRAFT PRODUCTS

                const publicProduct =
                    await tx.product.findFirst({

                        where: {

                            id: product.id,

                            status: "PUBLISHED",

                            deletedAt: null

                        }

                    });


                assert.equal(
                    publicProduct,
                    null
                );

                pass("Draft publication filtering");


                // INTENTIONALLY ROLL BACK ALL TEST DATA.

                throw rollbackSignal;

            },

            {

                maxWait: 10000,

                timeout: 20000

            }

        );


        throw new Error(
            "Expected transaction rollback did not occur."
        );

    } catch (error) {

        if (error !== rollbackSignal) {

            throw error;

        }

    }


    // VERIFY THAT NOTHING WAS PERMANENTLY SAVED.

    const remainingCategory =
        await prisma.category.findUnique({

            where: {

                slug: testId

            }

        });


    const remainingProduct =
        await prisma.product.findUnique({

            where: {

                code: productCode

            }

        });


    assert.equal(remainingCategory, null);

    assert.equal(remainingProduct, null);

    pass("Transaction rollback and test record cleanup");

}


// ==========================================
// EXPECTED DATABASE ERROR HELPER
// ==========================================

async function expectDatabaseError(
    client,
    expectedCode,
    message,
    operation
) {

    await client.query("SAVEPOINT spi_test_check");

    let caughtError;

    try {

        await operation();

    } catch (error) {

        caughtError = error;

    } finally {

        await client.query(
            "ROLLBACK TO SAVEPOINT spi_test_check"
        );

        await client.query(
            "RELEASE SAVEPOINT spi_test_check"
        );

    }

    assert.ok(
        caughtError,
        `${message}: operation was incorrectly accepted`
    );

    assert.equal(
        caughtError.code,
        expectedCode,
        `${message}: unexpected database error code`
    );

    pass(message);

}


// ==========================================
// DATABASE CONSTRAINT TESTS
// ==========================================

async function testDatabaseConstraints() {

    const client = await pool.connect();

    let transactionOpen = false;
    let releaseError;

    try {

        await client.query("BEGIN");

        transactionOpen = true;

        const categoryId = randomUUID();

        const anotherCategoryId = randomUUID();

        const subcategoryId = randomUUID();

        const productId = randomUUID();


        // Prepare temporary test records.

        await client.query(

            `INSERT INTO public.categories
                (
                    id,
                    name,
                    slug,
                    "updatedAt"
                )
             VALUES ($1, $2, $3, NOW())`,

            [
                categoryId,
                "Temporary Constraint Category",
                `${testId}-constraint`
            ]

        );


        await client.query(

            `INSERT INTO public.categories
                (
                    id,
                    name,
                    slug,
                    "updatedAt"
                )
             VALUES ($1, $2, $3, NOW())`,

            [
                anotherCategoryId,
                "Another Temporary Category",
                `${testId}-another`
            ]

        );


        await client.query(

            `INSERT INTO public.subcategories
                (
                    id,
                    "categoryId",
                    name,
                    slug,
                    "updatedAt"
                )
             VALUES ($1, $2, $3, $4, NOW())`,

            [
                subcategoryId,
                categoryId,
                "Temporary Collection",
                testId
            ]

        );


        await client.query(

            `INSERT INTO public.products
                (
                    id,
                    code,
                    name,
                    slug,
                    "categoryId",
                    "subcategoryId",
                    "updatedAt"
                )
             VALUES (
                $1, $2, $3, $4, $5, $6, NOW()
             )`,

            [
                productId,
                productCode,
                "Temporary Constraint Product",
                testId,
                categoryId,
                subcategoryId
            ]

        );


        // TEST 13: NORMALIZED UNIQUE PRODUCT CODE

        await expectDatabaseError(

            client,

            "23505",

            "Case-insensitive duplicate product code rejected",

            () => client.query(

                `INSERT INTO public.products
                    (
                        id,
                        code,
                        name,
                        slug,
                        "categoryId",
                        "updatedAt"
                    )
                 VALUES (
                    $1, $2, $3, $4, $5, NOW()
                 )`,

                [
                    randomUUID(),
                    ` ${productCode.toLowerCase()} `,
                    "Duplicate Test Product",
                    `${testId}-duplicate`,
                    categoryId
                ]

            )

        );


        // TEST 14: INVALID CATEGORY RELATIONSHIP

        await expectDatabaseError(

            client,

            "23503",

            "Invalid product-subcategory relationship rejected",

            () => client.query(

                `UPDATE public.products
                 SET "categoryId" = $1
                 WHERE id = $2`,

                [
                    anotherCategoryId,
                    productId
                ]

            )

        );


        // TEST 15: INVALID PRODUCT NAME

        await expectDatabaseError(

            client,

            "23514",

            "Empty product name rejected",

            () => client.query(

                `UPDATE public.products
                 SET name = '   '
                 WHERE id = $1`,

                [productId]

            )

        );


        // TEST 16: INVALID PRODUCT VERSION

        await expectDatabaseError(

            client,

            "23514",

            "Invalid record version rejected",

            () => client.query(

                `UPDATE public.products
                 SET version = 0
                 WHERE id = $1`,

                [productId]

            )

        );


        // TEST 17: NEGATIVE MEDIA SIZE

        await expectDatabaseError(

            client,

            "23514",

            "Invalid media file size rejected",

            () => client.query(

                `INSERT INTO public.media
                    (
                        id,
                        "originalName",
                        "fileName",
                        bucket,
                        "storagePath",
                        type,
                        "mimeType",
                        "sizeBytes",
                        "updatedAt"
                    )
                 VALUES (
                    $1, $2, $3, $4, $5,
                    'IMAGE', 'image/webp', -100, NOW()
                 )`,

                [
                    randomUUID(),
                    "test.webp",
                    "test.webp",
                    "test",
                    `${testId}/test.webp`
                ]

            )

        );


        // TEST 18: RESTRICTED PRODUCT DELETION

        await expectDatabaseError(

            client,

            "42501",

            "Permanent product deletion blocked",

            () => client.query(

                `DELETE FROM public.products
                 WHERE id = $1`,

                [productId]

            )

        );


        // TEST 19: AUDIT LOG MODIFICATION PROTECTION

        await expectDatabaseError(

            client,

            "42501",

            "Audit log modification blocked",

            () => client.query(

                `UPDATE public.audit_logs
                 SET description = 'Temporary test'
                 WHERE FALSE`

            )

        );


        // TEST 20: MIGRATION HISTORY PROTECTION

        await expectDatabaseError(

            client,

            "42501",

            "Migration history access blocked",

            () => client.query(

                `SELECT 1
                 FROM public."_prisma_migrations"
                 LIMIT 1`

            )

        );


        // REMOVE ALL TEMPORARY RECORDS.

        await client.query("ROLLBACK");

        transactionOpen = false;

    } finally {

        try {

            if (transactionOpen) {

                await client.query("ROLLBACK");

            }

        } catch (error) {

            releaseError = error;

            throw error;

        } finally {

            client.release(releaseError);

        }

    }


    const remainingRecords =
        await prisma.product.count({

            where: {

                code: productCode

            }

        });


    const remainingCategories =
        await prisma.category.count({

            where: {

                slug: {

                    in: [

                        testId,

                        `${testId}-constraint`,

                        `${testId}-another`

                    ]

                }

            }

        });


    assert.equal(remainingRecords, 0);

    assert.equal(remainingCategories, 0);

    pass("Constraint test transaction cleanup");

}


// ==========================================
// RUNTIME DATABASE PERMISSION CHECK
// ==========================================

async function testRuntimePermissions() {

    const rows = await prisma.$queryRaw`

        SELECT

            current_user::text AS role,

            has_schema_privilege(
                current_user,
                'public',
                'CREATE'
            ) AS can_create_tables,

            has_table_privilege(
                current_user,
                'public.products',
                'SELECT'
            ) AS can_read_products,

            has_table_privilege(
                current_user,
                'public.products',
                'UPDATE'
            ) AS can_update_products,

            has_table_privilege(
                current_user,
                'public.products',
                'DELETE'
            ) AS can_delete_products

    `;


    const permissions = rows[0];


    assert.equal(
        permissions.role,
        "spi_runtime"
    );

    assert.equal(
        permissions.can_create_tables,
        false
    );

    assert.equal(
        permissions.can_read_products,
        true
    );

    assert.equal(
        permissions.can_update_products,
        true
    );

    assert.equal(
        permissions.can_delete_products,
        false
    );

    pass("Restricted runtime permissions verified");

}


// ==========================================
// MAIN TEST EXECUTION
// ==========================================

async function runTests() {

    console.log(
        "\n=========================================="
    );

    console.log(
        "SUJAL PLAY INDUSTRIES"
    );

    console.log(
        "DATABASE RELIABILITY TEST SUITE"
    );

    console.log(
        "==========================================\n"
    );


    try {

        verifyEnvironment();

        await connectDatabase();

        console.log(
            "\nRunning database tests...\n"
        );


        await testPrismaOperations();

        await testDatabaseConstraints();

        await testRuntimePermissions();


        console.log(
            "\n=========================================="
        );

        console.log(
            `SUCCESS: ${passed} tests passed.`
        );

        console.log(
            "All test records rolled back."
        );

        console.log(
            "Database reliability tests completed."
        );

        console.log(
            "==========================================\n"
        );

    } catch (error) {

        console.error(
            "\nDATABASE TEST FAILED"
        );

        console.error(
            "Error type:",
            error.name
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


runTests();
