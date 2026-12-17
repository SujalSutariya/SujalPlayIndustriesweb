
import assert from "node:assert/strict";

import {

    calculatePresenceStatistics

} from "../src/services/public/presence.service.js";


let passed = 0;


function test(message, operation) {

    operation();

    passed++;

    console.log(`[PASS ${passed}] ${message}`);

}


function location(city, state, extra = {}) {

    return {

        type: "installation",

        city,

        state,

        hasMapPosition: true,

        ...extra

    };

}


// ==========================================
// STATISTICS TESTS
// ==========================================

test("Empty installation records", () => {

    const result =
        calculatePresenceStatistics([]);


    assert.deepEqual(result, {

        states: 0,

        cities: 0,

        installations: 0,

        mappedLocations: 0

    });

});


test("Headquarters excluded from counts", () => {

    const result =
        calculatePresenceStatistics([

            location("Bharuch", "Gujarat", {

                type: "headquarters"

            })

        ]);


    assert.equal(result.installations, 0);

    assert.equal(result.states, 0);

});


test("Duplicate cities counted once", () => {

    const result =
        calculatePresenceStatistics([

            location("Bharuch", "Gujarat"),

            location("Bharuch", "Gujarat"),

            location("Surat", "Gujarat")

        ]);


    assert.equal(result.states, 1);

    assert.equal(result.cities, 2);

    assert.equal(result.installations, 3);

});


test("Multiple states counted correctly", () => {

    const result =
        calculatePresenceStatistics([

            location("Bharuch", "Gujarat"),

            location("Mumbai", "Maharashtra"),

            location("Jaipur", "Rajasthan")

        ]);


    assert.equal(result.states, 3);

    assert.equal(result.cities, 3);

    assert.equal(result.installations, 3);

});


test("Case and whitespace normalization", () => {

    const result =
        calculatePresenceStatistics([

            location("Bharuch", "Gujarat"),

            location(" BHARUCH ", " GUJARAT ")

        ]);


    assert.equal(result.states, 1);

    assert.equal(result.cities, 1);

    assert.equal(result.installations, 2);

});


test("Same city name in different states", () => {

    const result =
        calculatePresenceStatistics([

            location("Example City", "State A"),

            location("Example City", "State B")

        ]);


    assert.equal(result.states, 2);

    assert.equal(result.cities, 2);

});


test("Locations without valid map positions", () => {

    const result =
        calculatePresenceStatistics([

            location("Bharuch", "Gujarat"),

            location("Surat", "Gujarat", {

                hasMapPosition: false

            })

        ]);


    assert.equal(result.installations, 2);

    assert.equal(result.mappedLocations, 1);

});


console.log(

    `\nSUCCESS: ${passed} presence statistics tests passed.`

);
