import assert from "node:assert/strict";

import sharp from "sharp";

import { randomUUID } from "node:crypto";

import { prisma } from "../src/config/database.js";

import { env } from "../src/config/env.js";

import {

    getSupabaseStorageClient

} from "../src/config/supabaseStorage.js";

import {

    STORAGE_BUCKETS

} from "../src/config/storage.config.js";

import {

    getMediaUsage

} from "../src/repositories/mediaUsage.repository.js";


// ========================================
// CONFIGURATION
// ========================================

const BASE_URL =
    "http://localhost:4000/api/v1/admin";

const ADMIN_ORIGIN =
    "http://localhost:5174";

const email = process.argv[2]?.trim();

const password =
    process.env.SPI_TEST_ADMIN_PASSWORD;

delete process.env.SPI_TEST_ADMIN_PASSWORD;


const cookies = new Map();

const testIds = new Set();

const storageObjects = new Map();

const testPrefix = `spi-test-${randomUUID()}`;

let passed = 0;


// ========================================
// TEST HELPER
// ========================================

async function runTest(name, callback) {

    try {

        await callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        console.error(`FAIL: ${name}`);

        throw error;

    }

}


// ========================================
// COOKIE MANAGEMENT
// ========================================

function saveCookies(response) {

    for (const header of response.headers.getSetCookie()) {

        const pair = header.split(";")[0];

        const index = pair.indexOf("=");

        const name = pair.slice(0, index);

        const value = pair.slice(index + 1);


        if (!value) {

            cookies.delete(name);

        } else {

            cookies.set(name, value);

        }

    }

}


// ========================================
// REQUEST HELPER
// ========================================

async function request(

    path,

    method = "GET",

    body = null

) {

    const headers = {

        Origin: ADMIN_ORIGIN

    };


    if (cookies.size) {

        headers.Cookie = Array.from(

            cookies.entries()

        )

            .map(

                ([name, value]) => `${name}=${value}`

            )

            .join("; ");

    }


    const options = {

        method,

        headers,

        signal: AbortSignal.timeout(30000)

    };


    if (body instanceof FormData) {

        options.body = body;

    } else if (body !== null) {

        headers["Content-Type"] =
            "application/json";

        options.body = JSON.stringify(body);

    }


    const response = await fetch(

        `${BASE_URL}${path}`,

        options

    );


    saveCookies(response);


    const data = await response.json();


    return {

        status: response.status,

        data

    };

}


// ========================================
// TRACK TEMPORARY STORAGE OBJECTS
// ========================================

function trackObject(media) {

    storageObjects.set(

        `${media.bucket}/${media.storagePath}`,

        {

            bucket: media.bucket,

            path: media.storagePath

        }

    );

}


// ========================================
// CREATE TEMPORARY IMAGE
// ========================================

async function uploadTestImage(color, label) {

    const image = await sharp({

        create: {

            width: 600,

            height: 300,

            channels: 3,

            background: color

        }

    })

        .png()

        .toBuffer();


    const form = new FormData();

    form.append("folder", "products");


    form.append(

        "file",

        new Blob(

            [image],

            {
                type: "image/png"
            }

        ),

        `${testPrefix}-${label}.png`

    );


    const result = await request(

        "/media/upload",

        "POST",

        form

    );


    assert.equal(

        result.status,

        201,

        result.data.code

    );


    const media = result.data.data.media;


    testIds.add(media.id);

    trackObject(media);


    return media;

}


// ========================================
// CLEANUP TEST MEDIA
// ========================================

async function cleanup() {

    let failed = false;


    for (const id of testIds) {

        try {

            const media = await prisma.media.findFirst({

                where: {

                    id,

                    originalName: {

                        startsWith: testPrefix

                    }

                }

            });


            if (!media) {

                throw new Error(
                    "Temporary record verification failed."
                );

            }


            trackObject(media);


            if (!media.deletedAt) {

                const usage = await getMediaUsage(id);


                if (!usage || usage.isInUse) {

                    throw new Error(
                        "Test media unexpectedly in use."
                    );

                }


                await prisma.media.updateMany({

                    where: {

                        id,

                        deletedAt: null,

                        originalName: {

                            startsWith: testPrefix

                        }

                    },

                    data: {

                        deletedAt: new Date()

                    }

                });

            }

        } catch {

            failed = true;

            console.warn(
                "Test record cleanup requires review."
            );

        }

    }


    const supabase = getSupabaseStorageClient();


    for (const object of storageObjects.values()) {

        try {

            const active = await prisma.media.findFirst({

                where: {

                    bucket: object.bucket,

                    storagePath: object.path,

                    deletedAt: null

                },

                select: {

                    id: true

                }

            });


            if (active) {

                failed = true;

                continue;

            }


            const { error } = await supabase.storage

                .from(object.bucket)

                .remove([object.path]);


            if (error) {

                failed = true;

            }

        } catch {

            failed = true;

        }

    }


    if (failed) {

        throw new Error(
            "Some test media could not be cleaned up."
        );

    }

}


// ========================================
// MAIN TESTS
// ========================================

async function main() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Development environment required."
        );

    }


    if (!email || !password) {

        throw new Error(
            "Admin credentials are required."
        );

    }


    let original;

    let replacement;

    let published;

    let replaced;


    console.log("\nSPI MEDIA PUBLISHING TESTS\n");


    try {

        // TEST 1

        await runTest(

            "Super Admin login",

            async () => {

                const result = await request(

                    "/auth/login",

                    "POST",

                    { email, password }

                );


                assert.equal(result.status, 200);

                assert.equal(

                    result.data.data.admin.role,

                    "SUPER_ADMIN"

                );

            }

        );


        // TEST 2

        await runTest(

            "Original private image uploaded",

            async () => {

                original = await uploadTestImage(

                    "#41765c",

                    "original"

                );


                assert.equal(original.isPublic, false);

            }

        );


        // TEST 3

        await runTest(

            "Original media published",

            async () => {

                const result = await request(

                    `/media/${original.id}/publish`,

                    "POST",

                    {}

                );


                assert.equal(

                    result.status,

                    200,

                    result.data.code

                );


                published = result.data.data.media;

                trackObject(published);


                assert.equal(published.isPublic, true);

                assert.equal(published.id, original.id);

                assert.equal(

                    published.bucket,

                    STORAGE_BUCKETS.PUBLIC_IMAGES

                );

            }

        );


        // TEST 4

        await runTest(

            "Published image publicly accessible",

            async () => {

                const response = await fetch(

                    published.publicUrl,

                    {

                        signal: AbortSignal.timeout(20000)

                    }

                );


                assert.equal(response.status, 200);

                await response.arrayBuffer();

            }

        );


        // TEST 5

        await runTest(

            "Duplicate publication rejected",

            async () => {

                const result = await request(

                    `/media/${original.id}/publish`,

                    "POST",

                    {}

                );


                assert.equal(result.status, 409);

            }

        );


        // TEST 6

        await runTest(

            "Replacement draft uploaded",

            async () => {

                replacement = await uploadTestImage(

                    "#c62828",

                    "replacement"

                );


                assert.equal(replacement.isPublic, false);

            }

        );


        // TEST 7

        await runTest(

            "Self replacement rejected",

            async () => {

                const result = await request(

                    `/media/${original.id}/replace`,

                    "POST",

                    {

                        replacementId: original.id

                    }

                );


                assert.equal(result.status, 400);

            }

        );


        // TEST 8

        await runTest(

            "Published image replaced",

            async () => {

                const result = await request(

                    `/media/${original.id}/replace`,

                    "POST",

                    {

                        replacementId: replacement.id

                    }

                );


                assert.equal(

                    result.status,

                    200,

                    result.data.code

                );


                replaced = result.data.data.media;

                trackObject(replaced);


                assert.equal(replaced.isPublic, true);

            }

        );


        // TEST 9

        await runTest(

            "Original Media ID preserved",

            async () => {

                assert.equal(

                    replaced.id,

                    original.id

                );

                assert.notEqual(

                    replaced.storagePath,

                    published.storagePath

                );

            }

        );


        // TEST 10

        await runTest(

            "Replacement image content verified",

            async () => {

                const response = await fetch(

                    replaced.publicUrl,

                    {

                        signal: AbortSignal.timeout(20000)

                    }

                );


                assert.equal(response.status, 200);


                const buffer = Buffer.from(

                    await response.arrayBuffer()

                );


                const pixel = await sharp(buffer)

                    .resize(1, 1)

                    .removeAlpha()

                    .raw()

                    .toBuffer();


                assert.ok(

                    pixel[0] > pixel[1] + 80,

                    "Expected the red replacement image."

                );

            }

        );


        // TEST 11

        await runTest(

            "Replacement draft archived",

            async () => {

                const result = await request(

                    `/media/${replacement.id}`

                );


                assert.equal(result.status, 404);

            }

        );


        // TEST 12

        await runTest(

            "Publishing and replacement audited",

            async () => {

                const records = await prisma.auditLog.findMany({

                    where: {

                        entityType: "MEDIA",

                        entityId: original.id,

                        action: {

                            in: ["PUBLISH", "REPLACE"]

                        }

                    },

                    select: {

                        action: true

                    }

                });


                const actions = records.map(

                    record => record.action

                );


                assert.ok(actions.includes("PUBLISH"));

                assert.ok(actions.includes("REPLACE"));

            }

        );


        // TEST 13

        await runTest(

            "Temporary media cleanup",

            async () => {

                await cleanup();

                testIds.clear();

                storageObjects.clear();

            }

        );


        // TEST 14

        await runTest(

            "Administrator logout",

            async () => {

                const result = await request(

                    "/auth/logout",

                    "POST",

                    {}

                );


                assert.equal(result.status, 200);

            }

        );


        console.log("\n================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("TOTAL: 14");

        console.log("================================");

        console.log("ALL MEDIA PUBLISHING TESTS PASSED");


    } finally {

        if (testIds.size > 0) {

            try {

                await cleanup();

            } catch {

                console.warn(
                    "Temporary media cleanup requires review."
                );

            }

        }


        if (cookies.has("spi_admin_refresh")) {

            try {

                await request(

                    "/auth/logout",

                    "POST",

                    {}

                );

            } catch {

                console.warn(
                    "Session cleanup requires review."
                );

            }

        }

        cookies.clear();

    }

}


main()

    .catch(error => {

        console.error("\nMEDIA PUBLISHING TEST FAILED");

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });