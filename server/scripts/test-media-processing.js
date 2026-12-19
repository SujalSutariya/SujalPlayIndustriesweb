import assert from "node:assert/strict";

import sharp from "sharp";

import { PDFDocument } from "pdf-lib";


import {

    processMediaFile

} from "../src/services/mediaProcessing.service.js";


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
// RUN TESTS
// ========================================

async function main() {

    console.log("\n========================================");

    console.log("SPI MEDIA PROCESSING TESTS");

    console.log("========================================\n");


    // Generate local image test fixtures.

    const image = await sharp({

        create: {

            width: 3000,

            height: 1500,

            channels: 3,

            background: "#41765c"

        }

    })

        .jpeg()

        .toBuffer();


    const logo = await sharp({

        create: {

            width: 400,

            height: 200,

            channels: 4,

            background: {

                r: 255,

                g: 0,

                b: 0,

                alpha: 0.5

            }

        }

    })

        .png()

        .toBuffer();


    const pdf = await PDFDocument.create();

    pdf.addPage();

    const document = Buffer.from(
        await pdf.save()
    );


    // TEST 1

    await runTest(
        "JPEG converted to WebP",
        async () => {

            const result = await processMediaFile({

                buffer: image,

                originalName: "product.jpg",

                mimeType: "image/jpeg",

                folder: "products"

            });


            const output = await sharp(
                result.buffer
            ).metadata();


            assert.equal(output.format, "webp");

            assert.equal(result.type, "IMAGE");

            assert.equal(result.mimeType, "image/webp");

        }
    );


    // TEST 2

    await runTest(
        "Product resolution optimized",
        async () => {

            const result = await processMediaFile({

                buffer: image,

                originalName: "product.jpg",

                mimeType: "image/jpeg",

                folder: "products"

            });


            assert.equal(result.width, 1600);

            assert.equal(result.height, 800);

        }
    );


    // TEST 3

    await runTest(
        "Transparent client logo preserved",
        async () => {

            const result = await processMediaFile({

                buffer: logo,

                originalName: "client.png",

                mimeType: "image/png",

                folder: "clientele"

            });


            const metadata = await sharp(

                result.buffer

            ).metadata();


            assert.equal(metadata.hasAlpha, true);

        }
    );


    // TEST 4

    await runTest(
        "Small image not enlarged",
        async () => {

            const result = await processMediaFile({

                buffer: logo,

                originalName: "logo.png",

                mimeType: "image/png",

                folder: "branding"

            });


            assert.equal(result.width, 400);

            assert.equal(result.height, 200);

        }
    );


    // TEST 5

    await runTest(
        "Incorrect image MIME type rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: image,

                    originalName: "image.png",

                    mimeType: "image/png",

                    folder: "products"

                }),

                /does not match/

            );

        }
    );


    // TEST 6

    await runTest(
        "Corrupted image rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: Buffer.from("invalid-image"),

                    originalName: "broken.png",

                    mimeType: "image/png",

                    folder: "products"

                }),

                /corrupted image/

            );

        }
    );


    // TEST 7

    await runTest(
        "Oversized image rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: Buffer.alloc(5000001),

                    originalName: "large.png",

                    mimeType: "image/png",

                    folder: "products"

                }),

                /size limit/

            );

        }
    );


    // TEST 8

    await runTest(
        "Valid PDF catalogue accepted",
        async () => {

            const result = await processMediaFile({

                buffer: document,

                originalName: "catalogue.pdf",

                mimeType: "application/pdf",

                folder: "catalogues"

            });


            assert.equal(result.type, "DOCUMENT");

            assert.equal(result.pageCount, 1);

            assert.equal(result.mimeType, "application/pdf");

        }
    );


    // TEST 9

    await runTest(
        "Invalid PDF rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: Buffer.from("invalid-pdf"),

                    originalName: "catalogue.pdf",

                    mimeType: "application/pdf",

                    folder: "catalogues"

                }),

                /Invalid PDF/

            );

        }
    );


    // TEST 10

    await runTest(
        "Unsupported file type rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: Buffer.from("test"),

                    originalName: "file.txt",

                    mimeType: "text/plain",

                    folder: "general"

                }),

                /Unsupported media/

            );

        }
    );


    // TEST 11

    await runTest(
        "Invalid media folder rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: image,

                    originalName: "product.jpg",

                    mimeType: "image/jpeg",

                    folder: "../invalid"

                }),

                /Invalid media folder/

            );

        }
    );


    // TEST 12

    await runTest(
        "Invalid original filename rejected",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: image,

                    originalName: "../product.jpg",

                    mimeType: "image/jpeg",

                    folder: "products"

                }),

                /Invalid original filename/

            );

        }
    );


    // TEST 13

    await runTest(
        "PDF rejected from product image folder",
        async () => {

            await assert.rejects(

                processMediaFile({

                    buffer: document,

                    originalName: "catalogue.pdf",

                    mimeType: "application/pdf",

                    folder: "products"

                }),

                /Documents are not permitted/

            );

        }
    );


    // FINAL RESULTS

    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log("FAILED: 0");

    console.log("TOTAL: 13");

    console.log("========================================\n");

    console.log("ALL MEDIA PROCESSING TESTS PASSED");

}


main().catch(error => {

    console.error("\nMEDIA PROCESSING TEST FAILED");

    console.error(error.message);

    process.exitCode = 1;

}); 