
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";


const submissionId = randomUUID();

const url =
    "http://127.0.0.1:4000/api/v1/public/enquiries";


const body = {

    enquiryType: "general",

    customerName: "SPI Concurrency Test",

    organization: "Temporary Test Organization",

    phone: "+919000000000",

    email: "test@example.com",

    city: "Bharuch",

    state: "Gujarat",

    requirements: "Temporary concurrency test.",

    consent: true,

    submissionId,

    items: [],

    website: ""

};


async function submit() {

    const response = await fetch(url, {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify(body)

    });

    return {

        status: response.status,

        body: await response.json()

    };

}


async function main() {

    console.log(

        "Test submission key:",

        submissionId

    );

    try {

        const results = await Promise.all([

            submit(),

            submit(),

            submit()

        ]);


        const statuses = results.map(

            result => result.status

        );


        console.log("Response statuses:", statuses);


        assert.equal(

            statuses.filter(status => status === 201).length,

            1

        );


        assert.equal(

            statuses.filter(status => status === 409).length,

            2

        );


        console.log(

            "SUCCESS: Only one enquiry was created."

        );

    } catch (error) {

        console.error(error.message);

        process.exitCode = 1;

    }

}


main();
