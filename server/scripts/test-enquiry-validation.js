
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import {
    createEnquirySchema
} from "../src/validators/enquiry.validator.js";


const productA = randomUUID();

const productB = randomUUID();


const baseEnquiry = {

    enquiryType: "general",

    customerName: "Test Customer",

    organization: "Example Organization",

    phone: "+91 90000 00000",

    email: "TEST@example.com",

    city: "Bharuch",

    state: "Gujarat",

    requirements: "Playground equipment quotation.",

    consent: true,

    submissionId: randomUUID()

};


let passed = 0;


function test(message, operation) {

    operation();

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


function valid(data) {

    const result =
        createEnquirySchema.safeParse(data);

    assert.equal(

        result.success,

        true,

        JSON.stringify(result.error?.issues)

    );

    return result.data;

}


function invalid(data) {

    const result =
        createEnquirySchema.safeParse(data);

    assert.equal(result.success, false);

}


// ==========================================
// GENERAL ENQUIRY TESTS
// ==========================================

test("Valid general enquiry", () => {

    valid(baseEnquiry);

});


test("Phone and email normalization", () => {

    const result = valid(baseEnquiry);

    assert.equal(

        result.phone,

        "+919000000000"

    );

    assert.equal(

        result.email,

        "test@example.com"

    );

});


test("Default country and empty product list", () => {

    const result = valid(baseEnquiry);

    assert.equal(result.country, "India");

    assert.deepEqual(result.items, []);

});


test("Optional email accepted", () => {

    const result = valid({

        ...baseEnquiry,

        email: ""

    });

    assert.equal(result.email, null);

});


test("Invalid phone rejected", () => {

    invalid({

        ...baseEnquiry,

        phone: "123"

    });

});


test("Invalid email rejected", () => {

    invalid({

        ...baseEnquiry,

        email: "invalid-email"

    });

});


test("Missing consent rejected", () => {

    invalid({

        ...baseEnquiry,

        consent: false

    });

});


test("Missing general requirements rejected", () => {

    invalid({

        ...baseEnquiry,

        requirements: ""

    });

});


// ==========================================
// PRODUCT ENQUIRY TESTS
// ==========================================

test("Valid single product enquiry", () => {

    valid({

        ...baseEnquiry,

        enquiryType: "single-product",

        items: [

            {
                productId: productA,
                quantity: 2
            }

        ]

    });

});


test("Single product enquiry requires a product", () => {

    invalid({

        ...baseEnquiry,

        enquiryType: "single-product",

        items: []

    });

});


test("Valid multiple product enquiry", () => {

    valid({

        ...baseEnquiry,

        enquiryType: "multi-product",

        items: [

            {
                productId: productA,
                quantity: 2
            },

            {
                productId: productB,
                quantity: 3
            }

        ]

    });

});


test("Duplicate products rejected", () => {

    invalid({

        ...baseEnquiry,

        enquiryType: "multi-product",

        items: [

            {
                productId: productA,
                quantity: 2
            },

            {
                productId: productA,
                quantity: 3
            }

        ]

    });

});


test("Invalid quantity rejected", () => {

    invalid({

        ...baseEnquiry,

        enquiryType: "single-product",

        items: [

            {
                productId: productA,
                quantity: 0
            }

        ]

    });

});


test("Invalid product ID rejected", () => {

    invalid({

        ...baseEnquiry,

        enquiryType: "single-product",

        items: [

            {
                productId: "invalid",
                quantity: 1
            }

        ]

    });

});


test("Unauthorized fields rejected", () => {

    invalid({

        ...baseEnquiry,

        status: "CONVERTED",

        adminNotes: "Unauthorized modification."

    });

});


test("Invalid submission ID rejected", () => {

    invalid({

        ...baseEnquiry,

        submissionId: "invalid"

    });

});


console.log(

    `\nSUCCESS: ${passed} enquiry validation tests passed.`

);
