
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

    getPublicProjects,

    getPublicProjectDetails,

    getRelatedProjects

} from "../src/services/public/project.service.js";


const testId =
    `spi-project-test-${randomUUID()}`;


const rollbackSignal =
    new Error("INTENTIONAL_PROJECT_TEST_ROLLBACK");


let passed = 0;


function pass(message) {

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


async function expectNotFound(operation) {

    await assert.rejects(

        operation,

        error =>

            error.statusCode === 404 &&

            error.code === "NOT_FOUND"

    );

}


// ==========================================
// PROJECT TEST TRANSACTION
// ==========================================

async function runProjectTests() {

    try {

        await prisma.$transaction(

            async tx => {

                async function createProject(

                    suffix,

                    status,

                    extra = {}

                ) {

                    return tx.project.create({

                        data: {

                            name:

                                `${testId} ${suffix}`,

                            slug:

                                `${testId}-${suffix}`,

                            sector: "EDUCATION",

                            city: "Bharuch",

                            state: "Gujarat",

                            country: "India",

                            shortDescription:

                                "Temporary project test.",

                            description:

                                "Not a real business installation.",

                            status,

                            ...extra

                        }

                    });

                }


                const main = await createProject(

                    "main",

                    "PUBLISHED",

                    {

                        isFeatured: true

                    }

                );


                const related = await createProject(

                    "related",

                    "PUBLISHED"

                );


                const draft = await createProject(

                    "draft",

                    "DRAFT"

                );


                const deleted = await createProject(

                    "deleted",

                    "PUBLISHED",

                    {

                        deletedAt: new Date()

                    }

                );


                // TEST 1: Published details.

                const details =
                    await getPublicProjectDetails(

                        main.slug,

                        "en",

                        tx

                    );


                assert.equal(details.id, main.id);

                pass("Published project details retrieved");


                // TEST 2: Location.

                assert.equal(

                    details.city,

                    "Bharuch"

                );


                assert.equal(

                    details.state,

                    "Gujarat"

                );

                pass("Project location formatting");


                // TEST 3: Missing media.

                assert.equal(details.cover, null);

                assert.deepEqual(details.images, []);

                pass("Missing project photographs handled");


                // TEST 4: Missing installed equipment.

                assert.deepEqual(details.equipment, []);

                pass("Empty equipment relationships handled");


                // TEST 5: Language fallback.

                const hindi =
                    await getPublicProjectDetails(

                        main.slug,

                        "hi",

                        tx

                    );


                assert.equal(hindi.name, main.name);

                pass("Project translation fallback");


                // TEST 6: Search and publication.

                const list =
                    await getPublicProjects({

                        page: 1,

                        limit: 20,

                        sort: "display-order",

                        language: "en",

                        search: testId

                    }, tx);


                assert.equal(list.meta.total, 2);

                assert.equal(list.data.length, 2);

                pass("Project search and publication filtering");


                // TEST 7: Featured filter.

                const featured =
                    await getPublicProjects({

                        page: 1,

                        limit: 20,

                        sort: "display-order",

                        language: "en",

                        search: testId,

                        featured: true

                    }, tx);


                assert.equal(featured.meta.total, 1);

                assert.equal(

                    featured.data[0].id,

                    main.id

                );

                pass("Featured project filtering");


                // TEST 8: Sector and location.

                const filtered =
                    await getPublicProjects({

                        page: 1,

                        limit: 20,

                        sort: "display-order",

                        language: "en",

                        search: testId,

                        sector: "EDUCATION",

                        state: "Gujarat",

                        city: "Bharuch"

                    }, tx);


                assert.equal(filtered.meta.total, 2);

                pass("Sector and location filters");


                // TEST 9: Pagination.

                const paginated =
                    await getPublicProjects({

                        page: 1,

                        limit: 1,

                        sort: "display-order",

                        language: "en",

                        search: testId

                    }, tx);


                assert.equal(

                    paginated.data.length,

                    1

                );


                assert.equal(

                    paginated.meta.totalPages,

                    2

                );

                pass("Project pagination");


                // TEST 10: Draft protection.

                await expectNotFound(() =>

                    getPublicProjectDetails(

                        draft.slug,

                        "en",

                        tx

                    )

                );

                pass("Draft project hidden");


                // TEST 11: Soft-delete protection.

                await expectNotFound(() =>

                    getPublicProjectDetails(

                        deleted.slug,

                        "en",

                        tx

                    )

                );

                pass("Soft-deleted project hidden");


                // TEST 12: Related projects.

                const recommendations =
                    await getRelatedProjects(

                        main.slug,

                        {

                            limit: 20,

                            language: "en"

                        },

                        tx

                    );


                const ids =
                    recommendations.map(
                        project => project.id
                    );


                assert.ok(!ids.includes(main.id));

                assert.ok(!ids.includes(draft.id));

                assert.ok(!ids.includes(deleted.id));

                assert.equal(

                    new Set(ids).size,

                    ids.length

                );


                // If other real published projects
                // exist, they may also be returned.

                const temporaryRecommendations =
                    ids.filter(id =>

                        [

                            main.id,

                            related.id,

                            draft.id,

                            deleted.id

                        ].includes(id)

                    );


                if (temporaryRecommendations.length) {

                    assert.deepEqual(

                        temporaryRecommendations,

                        [related.id]

                    );

                }

                pass("Related project publication protection");


                throw rollbackSignal;

            },

            {

                maxWait: 20000,

                timeout: 120000

            }

        );


        throw new Error(

            "Expected rollback did not occur."

        );

    } catch (error) {

        if (error !== rollbackSignal) {

            throw error;

        }

    }


    // TEST 13: Confirm rollback.

    const remaining =
        await prisma.project.count({

            where: {

                slug: {

                    startsWith: testId

                }

            }

        });


    assert.equal(remaining, 0);

    pass("All temporary projects rolled back");

}


// ==========================================
// MAIN EXECUTION
// ==========================================

async function main() {

    console.log(

        "\nSPI PROJECT INTEGRATION TESTS\n"

    );


    try {

        verifySeedEnvironment();

        await connectDatabase();

        await runProjectTests();


        console.log(

            `\nSUCCESS: ${passed} project tests passed.`

        );


        console.log(

            "No temporary projects were retained."

        );

    } catch (error) {

        console.error(

            "\nPROJECT TEST FAILED"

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

