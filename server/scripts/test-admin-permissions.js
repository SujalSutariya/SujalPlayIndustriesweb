import assert from "node:assert/strict";


import {

    PERMISSIONS,

    getRolePermissions,

    hasPermission

} from "../src/config/adminPermissions.js";


import {

    requirePermission

} from "../src/middleware/requirePermission.js";


let passed = 0;


// ========================================
// TEST HELPER
// ========================================

function runTest(name, callback) {

    try {

        callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        console.error(`FAIL: ${name}`);

        throw error;

    }

}


// ========================================
// SIMULATE AUTHORIZATION MIDDLEWARE
// ========================================

function testMiddleware(

    admin,

    permission,

    body = {}

) {

    let status = 200;

    let result = null;

    let nextCalled = false;


    const req = {

        admin,

        body,

        requestId: "test-request"

    };


    const res = {

        status(code) {

            status = code;

            return this;

        },


        json(data) {

            result = data;

            return this;

        },


        getHeader() {

            return undefined;

        }

    };


    requirePermission(permission)(

        req,

        res,

        () => {

            nextCalled = true;

        }

    );


    return {

        status,

        result,

        nextCalled

    };

}


// ========================================
// RUN TESTS
// ========================================

function main() {

    console.log("\n========================================");

    console.log("SPI ADMIN PERMISSION TESTS");

    console.log("========================================\n");


    runTest("Super Admin has all permissions", () => {

        assert.deepEqual(

            getRolePermissions("SUPER_ADMIN"),

            Object.values(PERMISSIONS)

        );

    });


    runTest("Content Manager can manage products", () => {

        assert.equal(

            hasPermission(

                "CONTENT_MANAGER",

                PERMISSIONS.PRODUCTS_MANAGE

            ),

            true

        );

    });


    runTest("Content Manager cannot manage admins", () => {

        assert.equal(

            hasPermission(

                "CONTENT_MANAGER",

                PERMISSIONS.ADMINS_MANAGE

            ),

            false

        );

    });


    runTest("Content Manager cannot access enquiries", () => {

        assert.equal(

            hasPermission(

                "CONTENT_MANAGER",

                PERMISSIONS.ENQUIRIES_VIEW

            ),

            false

        );

    });


    runTest("Sales Manager can manage enquiries", () => {

        assert.equal(

            hasPermission(

                "SALES_MANAGER",

                PERMISSIONS.ENQUIRIES_MANAGE

            ),

            true

        );

    });


    runTest("Sales Manager cannot manage products", () => {

        assert.equal(

            hasPermission(

                "SALES_MANAGER",

                PERMISSIONS.PRODUCTS_MANAGE

            ),

            false

        );

    });


    runTest("Sales Manager cannot change settings", () => {

        assert.equal(

            hasPermission(

                "SALES_MANAGER",

                PERMISSIONS.SETTINGS_MANAGE

            ),

            false

        );

    });


    runTest("Unknown role denied", () => {

        assert.deepEqual(

            getRolePermissions("UNKNOWN_ROLE"),

            []

        );


        assert.equal(

            hasPermission(

                "UNKNOWN_ROLE",

                PERMISSIONS.PRODUCTS_MANAGE

            ),

            false

        );

    });


    runTest("Unknown permission denied", () => {

        assert.equal(

            hasPermission(

                "SUPER_ADMIN",

                "invalid.permission"

            ),

            false

        );

    });


    runTest("Unauthenticated admin rejected", () => {

        const result = testMiddleware(

            null,

            PERMISSIONS.PRODUCTS_MANAGE

        );


        assert.equal(result.status, 401);

        assert.equal(result.nextCalled, false);

    });


    runTest("Inactive admin rejected", () => {

        const result = testMiddleware(

            {

                role: "SUPER_ADMIN",

                status: "INACTIVE"

            },

            PERMISSIONS.PRODUCTS_MANAGE

        );


        assert.equal(result.status, 403);

        assert.equal(result.nextCalled, false);

    });


    runTest("Suspended admin rejected", () => {

        const result = testMiddleware(

            {

                role: "SUPER_ADMIN",

                status: "SUSPENDED"

            },

            PERMISSIONS.PRODUCTS_MANAGE

        );


        assert.equal(result.status, 403);

        assert.equal(result.nextCalled, false);

    });


    runTest("Authorized admin permitted", () => {

        const result = testMiddleware(

            {

                role: "CONTENT_MANAGER",

                status: "ACTIVE"

            },

            PERMISSIONS.PRODUCTS_MANAGE

        );


        assert.equal(result.nextCalled, true);

    });


    runTest("Insufficient permission rejected", () => {

        const result = testMiddleware(

            {

                role: "SALES_MANAGER",

                status: "ACTIVE"

            },

            PERMISSIONS.PRODUCTS_MANAGE

        );


        assert.equal(result.status, 403);

        assert.equal(result.nextCalled, false);

    });


    runTest("Client role manipulation rejected", () => {

        const result = testMiddleware(

            {

                role: "SALES_MANAGER",

                status: "ACTIVE"

            },

            PERMISSIONS.ADMINS_MANAGE,

            {

                role: "SUPER_ADMIN"

            }

        );


        assert.equal(result.status, 403);

        assert.equal(result.nextCalled, false);

    });


    runTest("Invalid route permission rejected", () => {

        assert.throws(() => {

            requirePermission("invalid.permission");

        });

    });


    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log("FAILED: 0");

    console.log("TOTAL: 16");

    console.log("========================================\n");

    console.log("ALL ADMIN PERMISSION TESTS PASSED");

}


try {

    main();

} catch (error) {

    console.error(error.message);

    process.exitCode = 1;

}