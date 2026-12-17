
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import { once } from "node:events";

import express from "express";

import {

    enquiryRateLimiter,

    preventEnquiryCaching,

    requireEnquiryJson,

    validateEnquirySize,

    checkEnquiryHoneypot

} from "../src/middleware/enquirySecurity.js";

import {

    createEnquirySchema

} from "../src/validators/enquiry.validator.js";


const app = express();

let passed = 0;


// ==========================================
// TEST REQUEST VALIDATION
// ==========================================

function validateBody(req, res, next) {

    const result =
        createEnquirySchema.safeParse(req.body);

    if (!result.success) {

        return res.status(422).json({

            success: false,

            code: "VALIDATION_ERROR"

        });

    }

    req.validated = {

        body: result.data

    };

    next();

}


// ==========================================
// TEMPORARY TEST ROUTE
// ==========================================

app.post(

    "/enquiries",

    preventEnquiryCaching,

    enquiryRateLimiter,

    requireEnquiryJson,

    express.json({

        limit: "64kb"

    }),

    validateEnquirySize,

    validateBody,

    checkEnquiryHoneypot,

    (req, res) => {

        return res.status(201).json({

            success: true

        });

    }

);


// ==========================================
// TEST ERROR HANDLING
// ==========================================

app.use((error, req, res, next) => {

    if (error.type === "entity.too.large") {

        return res.status(413).json({

            success: false

        });

    }

    return res.status(error.status || 500).json({

        success: false

    });

});


// ==========================================
// TEST CUSTOMER DATA
// ==========================================

function createTestBody(extra = {}) {

    return {

        enquiryType: "general",

        customerName: "Security Test Customer",

        phone: "+919000000000",

        email: "test@example.com",

        city: "Bharuch",

        requirements: "Temporary security test.",

        consent: true,

        submissionId: randomUUID(),

        website: "",

        ...extra

    };

}


function pass(message) {

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


// ==========================================
// START TEST SERVER
// ==========================================

async function main() {

    const server =
        app.listen(0, "127.0.0.1");

    try {

        await once(server, "listening");

        const port = server.address().port;

        const url =
            `http://127.0.0.1:${port}/enquiries`;


        async function submit(

            data,

            contentType = "application/json"

        ) {

            return fetch(url, {

                method: "POST",

                headers: {

                    "Content-Type": contentType

                },

                body: JSON.stringify(data)

            });

        }


        // TEST 1

        let response = await submit(
            createTestBody()
        );

        assert.equal(response.status, 201);

        pass("Valid enquiry accepted");


        // TEST 2

        assert.equal(

            response.headers.get("cache-control"),

            "no-store"

        );

        pass("Response caching disabled");


        // TEST 3

        response = await submit(

            createTestBody({

                website: "spam.example.com"

            })

        );

        assert.equal(response.status, 400);

        pass("Honeypot spam rejected");


        // TEST 4

        response = await submit(

            createTestBody(),

            "text/plain"

        );

        assert.equal(response.status, 415);

        pass("Unsupported content type rejected");


        // TEST 5

        response = await submit(

            createTestBody({

                requirements: "x".repeat(35000)

            })

        );

        assert.equal(response.status, 413);

        pass("Oversized enquiry rejected");


        // TEST 6

        response = await submit(

            createTestBody({

                consent: false

            })

        );

        assert.equal(response.status, 422);

        pass("Missing consent rejected");


        // TEST 7

        response = await submit(

            createTestBody({

                status: "CONVERTED"

            })

        );

        assert.equal(response.status, 422);

        pass("Unauthorized fields rejected");


        // Seven tests above consumed six requests.
        // Consume the four remaining requests.

        for (let i = 0; i < 4; i++) {

            response = await submit(
                createTestBody()
            );

            assert.equal(response.status, 201);

        }

        pass("Requests within rate limit accepted");


        // TEST 9

        response = await submit(
            createTestBody()
        );

        assert.equal(response.status, 429);

        pass("Excessive requests blocked");


        // TEST 10

        assert.ok(

            response.headers.get("retry-after")

        );

        pass("Retry-After header available");


        console.log(

            `\nSUCCESS: ${passed} enquiry security tests passed.`

        );

    } catch (error) {

        console.error(

            "\nENQUIRY SECURITY TEST FAILED"

        );

        console.error(error.message);

        process.exitCode = 1;

    } finally {

        await new Promise(resolve =>

            server.close(resolve)

        );

    }

}


main();
