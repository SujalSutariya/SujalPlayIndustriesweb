import assert from "node:assert/strict";


import {

    getSupabaseStorageClient

} from "../src/config/supabaseStorage.js";


import {

    createSupabaseAuthClient

} from "../src/config/supabaseAuth.js";


import {

    STORAGE_BUCKETS

} from "../src/config/storage.config.js";


import {

    uploadDraftFile,

    getDraftPreviewUrl,

    removeDraftFile

} from "../src/services/storage.service.js";


// ========================================
// SAMPLE TEST IMAGE
// ========================================

const testImage = Buffer.from(

    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXioAAAAASUVORK5CYII=",

    "base64"

);


let passed = 0;

let uploadedFile = null;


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
// RUN STORAGE TESTS
// ========================================

async function main() {

    console.log("\n========================================");

    console.log("SPI STORAGE SERVICE TESTS");

    console.log("========================================\n");


    const supabase =
        getSupabaseStorageClient();


    try {

        // TEST 1 — VERIFY STORAGE BUCKETS.

        await runTest(
            "Storage buckets verified",
            async () => {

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

                        !error && data,

                        `Storage bucket not found: ${bucket.name}`

                    );


                    assert.equal(

                        data.public,

                        bucket.public

                    );

                }

            }
        );


        // TEST 2 — INVALID MIME TYPE.

        await runTest(
            "Unsupported file type rejected",
            async () => {

                await assert.rejects(

                    uploadDraftFile({

                        buffer: testImage,

                        mimeType: "application/javascript",

                        folder: "general"

                    })

                );

            }
        );


        // TEST 3 — INVALID FOLDER.

        await runTest(
            "Invalid media folder rejected",
            async () => {

                await assert.rejects(

                    uploadDraftFile({

                        buffer: testImage,

                        mimeType: "image/png",

                        folder: "../invalid"

                    })

                );

            }
        );


        // TEST 4 — INVALID STORAGE PATH.

        await runTest(
            "Invalid storage path rejected",
            async () => {

                await assert.rejects(

                    getDraftPreviewUrl(

                        "../private-file.png"

                    )

                );

            }
        );


        // TEST 5 — UPLOAD PRIVATE IMAGE.

        await runTest(
            "Private test image uploaded",
            async () => {

                uploadedFile =
                    await uploadDraftFile({

                        buffer: testImage,

                        mimeType: "image/png",

                        folder: "general"

                    });


                assert.equal(

                    uploadedFile.bucket,

                    STORAGE_BUCKETS.DRAFTS

                );


                assert.equal(

                    uploadedFile.isPublic,

                    false

                );


                assert.equal(

                    uploadedFile.type,

                    "IMAGE"

                );

            }
        );


        // TEST 6 — PRIVATE STORAGE SECURITY.

        await runTest(
            "Anonymous private file download rejected",
            async () => {

                const anonymousClient =
                    createSupabaseAuthClient();


                const { error } =

                    await anonymousClient.storage

                        .from(STORAGE_BUCKETS.DRAFTS)

                        .download(

                            uploadedFile.storagePath

                        );


                assert.ok(

                    error,

                    "Anonymous private file access was unexpectedly allowed."

                );

            }
        );


        // TEST 7 — SIGNED PREVIEW ACCESS.

        await runTest(
            "Private signed preview verified",
            async () => {

                const url =
                    await getDraftPreviewUrl(

                        uploadedFile.storagePath

                    );


                const response = await fetch(

                    url,

                    {

                        signal: AbortSignal.timeout(
                            20000
                        )

                    }

                );


                assert.equal(

                    response.status,

                    200

                );


                const downloaded = Buffer.from(

                    await response.arrayBuffer()

                );


                assert.deepEqual(

                    downloaded,

                    testImage

                );

            }
        );


        // TEST 8 — DELETE TEMPORARY TEST IMAGE.

        await runTest(
            "Temporary test file removed",
            async () => {

                const removed =
                    await removeDraftFile(

                        uploadedFile.storagePath

                    );


                assert.equal(

                    removed,

                    true

                );


                uploadedFile = null;

            }
        );


        console.log("\n========================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("TOTAL: 8");

        console.log("========================================");

        console.log(
            "ALL STORAGE SERVICE TESTS PASSED"
        );


    } finally {

        if (uploadedFile) {

            try {

                await removeDraftFile(

                    uploadedFile.storagePath

                );

                console.log(
                    "CLEANUP: Test file removed"
                );

            } catch {

                console.warn(

                    "Temporary file cleanup could not be confirmed."

                );

            }

        }

    }

}


main().catch(error => {

    console.error(
        "\nSTORAGE SERVICE TEST FAILED"
    );

    console.error(error.message);

    process.exitCode = 1;

});