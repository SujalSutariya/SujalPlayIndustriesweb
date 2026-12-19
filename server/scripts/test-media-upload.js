import assert from "node:assert/strict";

import sharp from "sharp";

import { env } from "../src/config/env.js";

import {

    removeDraftFile

} from "../src/services/storage.service.js";

import {

    STORAGE_BUCKETS

} from "../src/config/storage.config.js";


// ========================================
// TEST CONFIGURATION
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

let uploadedPath = null;

let passed = 0;


// ========================================
// COOKIE HANDLING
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

    body,

    useCookies = true,

    origin = ADMIN_ORIGIN

) {

    const headers = {

        Origin: origin

    };


    if (useCookies && cookies.size > 0) {

        headers.Cookie = Array.from(

            cookies.entries()

        )

            .map(

                ([name, value]) =>
                    `${name}=${value}`

            )

            .join("; ");

    }


    const multipart = body instanceof FormData;


    if (!multipart) {

        headers["Content-Type"] =
            "application/json";

    }


    const response = await fetch(

        `${BASE_URL}${path}`,

        {

            method: "POST",

            headers,

            body: multipart

                ? body

                : JSON.stringify(body),

            signal: AbortSignal.timeout(30000)

        }

    );


    if (useCookies) {

        saveCookies(response);

    }


    return response;

}


// ========================================
// CREATE UPLOAD FORM
// ========================================

function createForm(

    buffer,

    mimeType,

    fileName,

    folder

) {

    const form = new FormData();

    form.append("folder", folder);


    if (buffer) {

        form.append(

            "file",

            new Blob(

                [buffer],

                {
                    type: mimeType
                }

            ),

            fileName

        );

    }


    return form;

}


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
// MAIN TESTS
// ========================================

async function main() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Media upload tests are development-only."
        );

    }


    if (!email || !password) {

        throw new Error(
            "Super Admin credentials are required."
        );

    }


    console.log("\n========================================");

    console.log("SPI MEDIA UPLOAD API TESTS");

    console.log("========================================\n");


    const testImage = await sharp({

        create: {

            width: 2000,

            height: 1000,

            channels: 3,

            background: "#41765c"

        }

    })

        .jpeg()

        .toBuffer();


    try {

        // TEST 1

        await runTest(
            "Unauthenticated upload rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        testImage,

                        "image/jpeg",

                        "test.jpg",

                        "products"

                    ),

                    false

                );


                assert.equal(response.status, 401);

            }
        );


        // TEST 2

        await runTest(
            "Super Admin login successful",
            async () => {

                const response = await request(

                    "/auth/login",

                    {

                        email,

                        password

                    }

                );


                assert.equal(response.status, 200);


                const data = await response.json();


                assert.equal(

                    data.data.admin.role,

                    "SUPER_ADMIN"

                );

            }
        );


        // TEST 3

        await runTest(
            "JSON upload request rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    {}

                );


                assert.equal(response.status, 415);

            }
        );


        // TEST 4

        await runTest(
            "Missing upload file rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        null,

                        null,

                        null,

                        "products"

                    )

                );


                assert.equal(response.status, 400);

            }
        );


        // TEST 5

        await runTest(
            "Unsupported file type rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        Buffer.from("test"),

                        "text/plain",

                        "test.txt",

                        "products"

                    )

                );


                assert.equal(response.status, 415);

            }
        );


        // TEST 6

        await runTest(
            "Invalid folder rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        testImage,

                        "image/jpeg",

                        "test.jpg",

                        "invalid-folder"

                    )

                );


                assert.equal(response.status, 400);

            }
        );


        // TEST 7

        await runTest(
            "Corrupted image rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        Buffer.from("invalid-image"),

                        "image/jpeg",

                        "broken.jpg",

                        "products"

                    )

                );


                assert.equal(response.status, 400);

            }
        );


        // TEST 8

        await runTest(
            "Oversized image rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        Buffer.alloc(5000001),

                        "image/jpeg",

                        "large.jpg",

                        "products"

                    )

                );


                assert.equal(response.status, 413);

            }
        );


        // TEST 9

        await runTest(
            "Public website origin rejected",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        testImage,

                        "image/jpeg",

                        "test.jpg",

                        "products"

                    ),

                    true,

                    "http://localhost:5173"

                );


                assert.equal(response.status, 403);

            }
        );


        // TEST 10

        await runTest(
            "Authenticated product image uploaded",
            async () => {

                const response = await request(

                    "/media/upload",

                    createForm(

                        testImage,

                        "image/jpeg",

                        "spi-test-product.jpg",

                        "products"

                    )

                );


                const result = await response.json();


                if (response.status !== 201) {

                    throw new Error(

                        `Upload failed: HTTP ${response.status} - ${result.code}`

                    );

                }


                const media = result.data.media;

                uploadedPath = media.storagePath;


                assert.equal(result.success, true);

                assert.equal(media.type, "IMAGE");

                assert.equal(media.mimeType, "image/webp");

                assert.equal(media.isPublic, false);


                assert.equal(

                    media.bucket,

                    STORAGE_BUCKETS.DRAFTS

                );


                assert.equal(media.width, 1600);

                assert.equal(media.height, 800);

                assert.ok(media.sizeBytes > 0);

                assert.ok(media.previewUrl);


                const preview = await fetch(

                    media.previewUrl,

                    {

                        signal: AbortSignal.timeout(
                            20000
                        )

                    }

                );


                assert.equal(preview.status, 200);


                const previewBuffer = Buffer.from(

                    await preview.arrayBuffer()

                );


                const metadata = await sharp(

                    previewBuffer

                ).metadata();


                assert.equal(metadata.format, "webp");

            }
        );


        // TEST 11

        await runTest(
            "Temporary uploaded image removed",
            async () => {

                assert.ok(uploadedPath);


                await removeDraftFile(
                    uploadedPath
                );


                uploadedPath = null;

            }
        );


        // TEST 12

        await runTest(
            "Administrator logout successful",
            async () => {

                const response = await request(

                    "/auth/logout",

                    {}

                );


                assert.equal(response.status, 200);


                const data = await response.json();


                assert.equal(

                    data.data.remoteRevocationConfirmed,

                    true

                );

            }
        );


        console.log("\n========================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("TOTAL: 12");

        console.log("========================================");

        console.log("ALL MEDIA UPLOAD TESTS PASSED");


    } finally {

        if (uploadedPath) {

            try {

                await removeDraftFile(uploadedPath);

            } catch {

                console.warn(
                    "Temporary file cleanup could not be confirmed."
                );

            }

        }


        if (cookies.has("spi_admin_refresh")) {

            try {

                const response = await request(

                    "/auth/logout",

                    {}

                );


                if (!response.ok) {

                    console.warn(
                        "Session cleanup could not be confirmed."
                    );

                }

            } catch {

                console.warn(
                    "Session cleanup failed."
                );

            }

        }


        cookies.clear();

    }

}


main().catch(error => {

    console.error("\nMEDIA UPLOAD TEST FAILED");

    console.error(error.message);

    console.error(`Tests passed before failure: ${passed}`);

    process.exitCode = 1;

});