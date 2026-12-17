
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

    createEnquirySchema

} from "../src/validators/enquiry.validator.js";

import {

    persistEnquiry

} from "../src/services/public/enquiry.service.js";


const rollbackSignal =
    new Error("INTENTIONAL_ENQUIRY_TEST_ROLLBACK");


const testId =
    `spi-enquiry-test-${randomUUID()}`;


const submissionId = randomUUID();

let passed = 0;


function pass(message) {

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


const baseInput = {

    enquiryType: "general",

    customerName: "Automated Integration Test",

    organization: "Temporary Test Organization",

    phone: "+919000000000",

    email: "test@example.com",

    city: "Bharuch",

    state: "Gujarat",

    requirements: "Temporary enquiry test.",

    consent: true,

    submissionId

};


// ==========================================
// RUN TRANSACTIONAL TESTS
// ==========================================

async function runTests() {

    try {

        await prisma.$transaction(async tx => {

            // TEST 1: Create general enquiry.

            const generalInput =
                createEnquirySchema.parse(baseInput);


            const general =
                await persistEnquiry(tx, generalInput);


            assert.equal(general.duplicate, false);

            assert.ok(

                general.enquiryNumber.startsWith("SPI-")

            );

            pass("General enquiry created");


            // TEST 2: Confirm saved customer data.

            const saved =
                await tx.enquiry.findUnique({

                    where: {

                        submissionKey: submissionId

                    }

                });


            assert.equal(

                saved.customerName,

                baseInput.customerName

            );

            assert.equal(saved.type, "GENERAL");

            assert.equal(saved.source, "WEBSITE");

            pass("Customer data and enquiry type saved");


            // TEST 3: Default sales status.

            assert.equal(saved.status, "NEW");

            assert.equal(saved.priority, "NORMAL");

            pass("Default sales status and priority");


            // TEST 4: Consent information.

            assert.ok(saved.consentAt);

            assert.equal(

                saved.consentVersion,

                "website-contact-v1"

            );

            pass("Customer consent recorded");


            // TEST 5: Duplicate protection.

            const duplicate =
                await persistEnquiry(tx, generalInput);


            assert.equal(duplicate.duplicate, true);


            const duplicateCount =
                await tx.enquiry.count({

                    where: {

                        submissionKey: submissionId

                    }

                });


            assert.equal(duplicateCount, 1);

            pass("Duplicate submission prevented");


            // Create temporary catalogue records.

            const category =
                await tx.category.create({

                    data: {

                        name: "Temporary Test Category",

                        slug: testId,

                        hasSubcategories: false,

                        status: "PUBLISHED"

                    }

                });


            const productA =
                await tx.product.create({

                    data: {

                        name: "Temporary Product A",

                        code: `${testId}-a`,

                        slug: `${testId}-a`,

                        categoryId: category.id,

                        status: "PUBLISHED"

                    }

                });


            const productB =
                await tx.product.create({

                    data: {

                        name: "Temporary Product B",

                        code: `${testId}-b`,

                        slug: `${testId}-b`,

                        categoryId: category.id,

                        status: "PUBLISHED"

                    }

                });


            // TEST 6: Multi-product enquiry.

            const multiInput =
                createEnquirySchema.parse({

                    ...baseInput,

                    submissionId: randomUUID(),

                    enquiryType: "multi-product",

                    items: [

                        {

                            productId: productA.id,

                            quantity: 2

                        },

                        {

                            productId: productB.id,

                            quantity: 3

                        }

                    ]

                });


            const multi =
                await persistEnquiry(tx, multiInput);


            assert.equal(multi.productCount, 2);

            assert.equal(multi.totalQuantity, 5);

            pass("Multi-product enquiry created");


            // TEST 7: Verify historical snapshots.

            const savedMulti =
                await tx.enquiry.findUnique({

                    where: {

                        submissionKey:

                            multiInput.submissionId

                    }

                });


            assert.equal(

                savedMulti.type,

                "MULTIPLE_PRODUCTS"

            );


            const items =
                await tx.enquiryItem.findMany({

                    where: {

                        enquiryId: savedMulti.id

                    },

                    orderBy: {

                        displayOrder: "asc"

                    }

                });


            assert.equal(items.length, 2);

            assert.equal(

                items[0].productName,

                productA.name

            );

            assert.equal(

                items[0].productCode,

                productA.code

            );

            assert.equal(items[0].quantity, 2);

            assert.equal(items[1].quantity, 3);

            pass("Historical product information preserved");


            // TEST 8: Product name changes must
            // not modify historical enquiry data.

            await tx.product.update({

                where: {

                    id: productA.id

                },

                data: {

                    name: "Updated Test Product"

                }

            });


            const historicalItem =
                await tx.enquiryItem.findUnique({

                    where: {

                        id: items[0].id

                    }

                });


            assert.equal(

                historicalItem.productName,

                "Temporary Product A"

            );

            pass("Product changes preserve enquiry history");


            // TEST 9: Draft product protection.

            await tx.product.update({

                where: {

                    id: productB.id

                },

                data: {

                    status: "DRAFT"

                }

            });


            const invalidInput =
                createEnquirySchema.parse({

                    ...baseInput,

                    submissionId: randomUUID(),

                    enquiryType: "single-product",

                    items: [

                        {

                            productId: productB.id,

                            quantity: 1

                        }

                    ]

                });


            await assert.rejects(

                () => persistEnquiry(tx, invalidInput),

                error => error.statusCode === 404

            );


            const invalidRecord =
                await tx.enquiry.findUnique({

                    where: {

                        submissionKey:

                            invalidInput.submissionId

                    }

                });


            assert.equal(invalidRecord, null);

            pass("Unavailable product prevents enquiry creation");


            // Roll back all temporary test data.

            throw rollbackSignal;

        }, {

            maxWait: 20000,

            timeout: 120000

        });


        throw new Error("Expected rollback did not occur.");

    } catch (error) {

        if (error !== rollbackSignal) {

            throw error;

        }

    }


    // TEST 10: Confirm rollback.

    const remaining =
        await prisma.enquiry.findUnique({

            where: {

                submissionKey: submissionId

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


    assert.equal(remaining, null);

    assert.equal(remainingProducts, 0);

    pass("Temporary enquiry and product records rolled back");

}


// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {

    console.log(

        "\nSPI ENQUIRY INTEGRATION TESTS\n"

    );


    try {

        verifySeedEnvironment();

        await connectDatabase();

        await runTests();


        console.log(

            `\nSUCCESS: ${passed} enquiry integration tests passed.`

        );

        console.log(

            "Temporary integration records were rolled back."

        );

    } catch (error) {

        console.error(

            "\nENQUIRY INTEGRATION TEST FAILED"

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
