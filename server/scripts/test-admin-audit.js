import assert from "node:assert/strict";

import { prisma } from "../src/config/database.js";


const BASE_URL =
    "http://localhost:4000/api/v1/admin";

const ADMIN_ORIGIN =
    "http://localhost:5174";


let passed = 0;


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


async function main() {

    console.log("\n========================================");

    console.log("SPI ADMIN AUDIT TESTS");

    console.log("========================================\n");


    let requestId;


    // TEST 1 — REJECT UNAUTHENTICATED LOG ACCESS.

    await runTest(
        "Unauthenticated audit access rejected",
        async () => {

            const response = await fetch(

                `${BASE_URL}/audit-logs`,

                {

                    headers: {

                        Origin: ADMIN_ORIGIN

                    }

                }

            );


            assert.equal(

                response.status,

                401

            );

        }
    );


    // TEST 2 — SUBMIT INVALID LOGIN DATA.

    await runTest(
        "Invalid login request rejected",
        async () => {

            const response = await fetch(

                `${BASE_URL}/auth/login`,

                {

                    method: "POST",

                    headers: {

                        Origin: ADMIN_ORIGIN,

                        "Content-Type":
                            "application/json"

                    },


                    body: JSON.stringify({})

                }

            );


            assert.equal(
                response.status,
                400
            );


            const data =
                await response.json();


            requestId = data.requestId;


            assert.ok(requestId);

        }
    );


    // TEST 3 — CHECK THE AUDIT RECORD.

    await runTest(
        "Failed login audit record created",
        async () => {

            const record =
                await prisma.auditLog.findFirst({

                    where: {

                        requestId,

                        action: "LOGIN_FAILED",

                        outcome: "FAILURE"

                    }

                });


            assert.ok(

                record,

                "Expected audit record was not created."

            );


            assert.equal(

                record.entityType,

                "ADMIN_AUTH"

            );


            assert.equal(

                record.actorId,

                null

            );


            assert.equal(

                record.description,

                "Invalid login request data."

            );

        }
    );


    // TEST 4 — VERIFY RUNTIME LOG PROTECTION.

    await runTest(
        "Audit logs cannot be updated or deleted by runtime role",
        async () => {

            const result = await prisma.$queryRaw`

                SELECT

                    has_table_privilege(

                        current_user,

                        'public.audit_logs',

                        'UPDATE'

                    ) AS can_update,


                    has_table_privilege(

                        current_user,

                        'public.audit_logs',

                        'DELETE'

                    ) AS can_delete

            `;


            assert.equal(

                result[0].can_update,

                false

            );


            assert.equal(

                result[0].can_delete,

                false

            );

        }
    );


    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log("FAILED: 0");

    console.log("TOTAL: 4");

    console.log("========================================\n");


    console.log(
        "ALL ADMIN AUDIT TESTS PASSED"
    );

}


main()

    .catch(error => {

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });