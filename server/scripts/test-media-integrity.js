import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import { prisma } from "../src/config/database.js";

import {

    STORAGE_BUCKETS,

    STORAGE_LIMITS,

    isAllowedMediaFolder,

    isAllowedImageType,

    isAllowedDocumentType

} from "../src/config/storage.config.js";


import {

    getSupabaseStorageClient

} from "../src/config/supabaseStorage.js";


import {

    getMediaUsage

} from "../src/repositories/mediaUsage.repository.js";


import {

    findMediaById,

    listMediaRecords

} from "../src/repositories/media.repository.js";


import {

    PERMISSIONS,

    hasPermission

} from "../src/config/adminPermissions.js";


// ========================================
// TEST CONFIGURATION
// ========================================

const BASE_URL =
    "http://localhost:4000/api/v1/admin";

const ADMIN_ORIGIN =
    "http://localhost:5174";


let passed = 0;

let failed = 0;

let checkedRecords = 0;


// ========================================
// TEST HELPER
// ========================================

async function runTest(name, callback) {

    try {

        await callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        failed++;

        console.error(`FAIL: ${name}`);

        console.error(error.message);

    }

}


// ========================================
// UNAUTHENTICATED REQUEST HELPER
// ========================================

async function request(path, method = "GET") {

    return fetch(

        `${BASE_URL}${path}`,

        {

            method,

            headers: {

                Origin: ADMIN_ORIGIN,

                "Content-Type": "application/json"

            },

            ...(method !== "GET"

                ? {

                    body: JSON.stringify({})

                }

                : {}

            ),

            signal: AbortSignal.timeout(30000)

        }

    );

}


// ========================================
// MEDIA INTEGRITY TESTS
// ========================================

async function main() {

    console.log("\n========================================");

    console.log("SUJAL PLAY INDUSTRIES");

    console.log("MEDIA INTEGRITY TESTS");

    console.log("========================================\n");


    // TEST 1

    await runTest(

        "Database connection verified",

        async () => {

            const result = await prisma.$queryRaw`

                SELECT 1 AS connected

            `;


            assert.equal(

                Number(result[0].connected),

                1

            );

        }

    );


    // TEST 2

    await runTest(

        "Restricted database role verified",

        async () => {

            const result = await prisma.$queryRaw`

                SELECT current_user::text AS role

            `;


            assert.equal(

                result[0].role,

                "spi_runtime"

            );

        }

    );


    // TEST 3

    await runTest(

        "Media database permissions verified",

        async () => {

            const result = await prisma.$queryRaw`

                SELECT

                    has_table_privilege(

                        current_user,

                        'public.media',

                        'SELECT'

                    ) AS can_select,


                    has_table_privilege(

                        current_user,

                        'public.media',

                        'INSERT'

                    ) AS can_insert,


                    has_table_privilege(

                        current_user,

                        'public.media',

                        'UPDATE'

                    ) AS can_update,


                    has_table_privilege(

                        current_user,

                        'public.media',

                        'DELETE'

                    ) AS can_delete

            `;


            assert.equal(result[0].can_select, true);

            assert.equal(result[0].can_insert, true);

            assert.equal(result[0].can_update, true);

            assert.equal(result[0].can_delete, false);

        }

    );


    // TEST 4

    await runTest(

        "Storage bucket configuration verified",

        async () => {

            const supabase =
                getSupabaseStorageClient();


            const buckets = [

                {

                    name: STORAGE_BUCKETS.DRAFTS,

                    public: false

                },

                {

                    name: STORAGE_BUCKETS.PUBLIC_IMAGES,

                    public: true

                },

                {

                    name: STORAGE_BUCKETS.PUBLIC_DOCUMENTS,

                    public: true

                }

            ];


            for (const bucket of buckets) {

                const { data, error } =

                    await supabase.storage

                        .getBucket(bucket.name);


                assert.ok(

                    data && !error,

                    `Unable to access ${bucket.name}`

                );


                assert.equal(

                    data.public,

                    bucket.public

                );

            }

        }

    );


    // TEST 5

    await runTest(

        "Super Admin media permissions verified",

        async () => {

            assert.equal(

                hasPermission(

                    "SUPER_ADMIN",

                    PERMISSIONS.MEDIA_VIEW

                ),

                true

            );


            assert.equal(

                hasPermission(

                    "SUPER_ADMIN",

                    PERMISSIONS.MEDIA_MANAGE

                ),

                true

            );

        }

    );


    // TEST 6

    await runTest(

        "Content Manager media permissions verified",

        async () => {

            assert.equal(

                hasPermission(

                    "CONTENT_MANAGER",

                    PERMISSIONS.MEDIA_VIEW

                ),

                true

            );


            assert.equal(

                hasPermission(

                    "CONTENT_MANAGER",

                    PERMISSIONS.MEDIA_MANAGE

                ),

                true

            );

        }

    );


    // TEST 7

    await runTest(

        "Sales Manager media access restricted",

        async () => {

            assert.equal(

                hasPermission(

                    "SALES_MANAGER",

                    PERMISSIONS.MEDIA_VIEW

                ),

                false

            );


            assert.equal(

                hasPermission(

                    "SALES_MANAGER",

                    PERMISSIONS.MEDIA_MANAGE

                ),

                false

            );

        }

    );


    // TEST 8

    await runTest(

        "Configured media limits verified",

        async () => {

            assert.equal(

                STORAGE_LIMITS.MAX_IMAGE_SIZE,

                5000000

            );


            assert.equal(

                STORAGE_LIMITS.MAX_DOCUMENT_SIZE,

                20000000

            );

        }

    );


    // TEST 9

    await runTest(

        "Unsupported media formats rejected",

        async () => {

            assert.equal(

                isAllowedImageType("image/svg+xml"),

                false

            );


            assert.equal(

                isAllowedDocumentType("text/html"),

                false

            );

        }

    );


    // TEST 10

    await runTest(

        "Unknown media record rejected",

        async () => {

            const media = await findMediaById(

                randomUUID()

            );


            assert.equal(media, null);

        }

    );


    // TEST 11

    await runTest(

        "Unknown media usage rejected",

        async () => {

            const result = await getMediaUsage(

                randomUUID()

            );


            assert.equal(result, null);

        }

    );


    // TEST 12

    await runTest(

        "Media library pagination verified",

        async () => {

            const result = await listMediaRecords({

                page: 1,

                limit: 5

            });


            assert.ok(

                Array.isArray(result.records)

            );


            assert.ok(

                result.records.length <= 5

            );


            assert.equal(

                result.pagination.page,

                1

            );


            assert.equal(

                result.pagination.limit,

                5

            );


            assert.doesNotThrow(() => {

                JSON.stringify(result);

            });

        }

    );


    // TEST 13

    await runTest(

        "Active media metadata integrity verified",

        async () => {

            let cursor;


            while (true) {

                const records = await prisma.media.findMany({

                    where: {

                        deletedAt: null

                    },

                    orderBy: {

                        id: "asc"

                    },

                    take: 100,

                    ...(cursor

                        ? {

                            cursor: { id: cursor },

                            skip: 1

                        }

                        : {}

                    ),

                    select: {

                        id: true,

                        type: true,

                        storagePath: true,

                        bucket: true,

                        fileName: true,

                        mimeType: true,

                        sizeBytes: true,

                        width: true,

                        height: true,

                        isPublic: true

                    }

                });


                if (records.length === 0) {

                    break;

                }


                for (const media of records) {

                    const parts =
                        media.storagePath.split("/");


                    assert.equal(

                        parts.length,

                        2,

                        `Invalid path: ${media.id}`

                    );


                    assert.ok(

                        isAllowedMediaFolder(parts[0]),

                        `Invalid folder: ${media.id}`

                    );


                    assert.equal(

                        parts[1],

                        media.fileName

                    );


                    assert.ok(

                        media.sizeBytes > 0n,

                        `Invalid file size: ${media.id}`

                    );


                    if (media.type === "IMAGE") {

                        assert.ok(

                            isAllowedImageType(media.mimeType)

                        );


                        assert.ok(

                            media.width > 0 &&

                            media.height > 0

                        );


                        assert.ok(

                            media.sizeBytes <=

                            BigInt(STORAGE_LIMITS.MAX_IMAGE_SIZE)

                        );

                    } else if (media.type === "DOCUMENT") {

                        assert.ok(

                            isAllowedDocumentType(media.mimeType)

                        );


                        assert.ok(

                            media.sizeBytes <=

                            BigInt(STORAGE_LIMITS.MAX_DOCUMENT_SIZE)

                        );

                    } else {

                        throw new Error(

                            `Unsupported media type: ${media.id}`

                        );

                    }


                    if (media.isPublic) {

                        const expectedBucket =

                            media.type === "IMAGE"

                                ? STORAGE_BUCKETS.PUBLIC_IMAGES

                                : STORAGE_BUCKETS.PUBLIC_DOCUMENTS;


                        assert.equal(

                            media.bucket,

                            expectedBucket

                        );

                    } else {

                        assert.equal(

                            media.bucket,

                            STORAGE_BUCKETS.DRAFTS

                        );

                    }


                    checkedRecords++;

                }


                cursor = records[records.length - 1].id;

            }


            console.log(

                `Active records checked: ${checkedRecords}`

            );


            if (checkedRecords === 0) {

                console.log(

                    "INFO: No active media records to inspect."

                );

            }

        }

    );


    // TEST 14

    await runTest(

        "Unauthenticated media library rejected",

        async () => {

            const response = await request("/media");

            assert.equal(response.status, 401);

        }

    );


    // TEST 15

    await runTest(

        "Unauthenticated media preview rejected",

        async () => {

            const response = await request(

                `/media/${randomUUID()}/preview`

            );


            assert.equal(response.status, 401);

        }

    );


    // TEST 16

    await runTest(

        "Unauthenticated publishing rejected",

        async () => {

            const response = await request(

                `/media/${randomUUID()}/publish`,

                "POST"

            );


            assert.equal(response.status, 401);

        }

    );


    // TEST 17

    await runTest(

        "Unauthenticated replacement rejected",

        async () => {

            const response = await request(

                `/media/${randomUUID()}/replace`,

                "POST"

            );


            assert.equal(response.status, 401);

        }

    );


    // TEST 18

    await runTest(

        "Unauthenticated archive rejected",

        async () => {

            const response = await request(

                `/media/${randomUUID()}/archive`,

                "POST"

            );


            assert.equal(response.status, 401);

        }

    );


    // TEST 19

    await runTest(

        "Unauthenticated metadata update rejected",

        async () => {

            const response = await request(

                `/media/${randomUUID()}`,

                "PATCH"

            );


            assert.equal(response.status, 401);

        }

    );


    // TEST 20

    await runTest(

        "Media audit history verified",

        async () => {

            const actions = [

                "UPLOAD",

                "UPDATE",

                "ARCHIVE",

                "PUBLISH",

                "REPLACE"

            ];


            for (const action of actions) {

                const count = await prisma.auditLog.count({

                    where: {

                        entityType: "MEDIA",

                        action,

                        outcome: "SUCCESS"

                    }

                });


                assert.ok(

                    count > 0,

                    `Missing audit history for ${action}`

                );

            }

        }

    );


    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log(`FAILED: ${failed}`);

    console.log(`TOTAL: ${passed + failed}`);

    console.log("========================================\n");


    if (failed > 0) {

        process.exitCode = 1;

    } else {

        console.log(

            "ALL MEDIA INTEGRITY TESTS PASSED"

        );

    }

}


main()

    .catch(error => {

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    }); 