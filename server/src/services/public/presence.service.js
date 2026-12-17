
import { prisma } from "../../config/database.js";


// ==========================================
// PUBLICATION PROTECTION
// ==========================================

const publishedFilter = {
    status: "PUBLISHED",
    deletedAt: null
};


const publicProjectWhere = {
    ...publishedFilter,
    showOnMap: true
};


// ==========================================
// PUBLIC LOCATION FIELD SELECTION
// ==========================================

const locationSelect = {

    id: true,

    name: true,

    slug: true,

    type: true,

    city: true,

    state: true,

    country: true,

    description: true,

    latitude: true,

    longitude: true,

    mapX: true,

    mapY: true,

    displayOrder: true,

    projects: {

        where: {

            project: {
                is: publicProjectWhere
            }

        },

        select: {

            project: {

                select: {

                    id: true,

                    name: true,

                    slug: true

                }

            }

        },

        orderBy: {
            id: "asc"
        }

    }

};


// ==========================================
// SAFE NUMBER CONVERSION
// ==========================================

function safeNumber(value) {

    if (value == null) {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : null;

}


// ==========================================
// VALIDATE SVG MAP POSITION
// ==========================================

function isValidMapPosition(x, y) {

    return (

        x !== null &&

        y !== null &&

        x >= 0 &&

        x <= 100 &&

        y >= 0 &&

        y <= 100

    );

}


// ==========================================
// VALIDATE GEOGRAPHIC POSITION
// ==========================================

function getGeographicPosition(location) {

    const latitude =
        safeNumber(location.latitude);

    const longitude =
        safeNumber(location.longitude);


    if (

        latitude === null ||

        longitude === null ||

        latitude < -90 ||

        latitude > 90 ||

        longitude < -180 ||

        longitude > 180

    ) {

        return {

            latitude: null,

            longitude: null

        };

    }


    return {

        latitude,

        longitude

    };

}


// ==========================================
// FORMAT PUBLIC LOCATION
// ==========================================

function formatLocation(location) {

    const x = safeNumber(location.mapX);

    const y = safeNumber(location.mapY);


    const coordinates =
        getGeographicPosition(location);


    // Resolve projects through ProjectLocation.

    const projects = (location.projects ?? [])

        .map(item => item.project)

        .filter(Boolean)

        .map(project => ({

            id: project.id,

            name: project.name,

            slug: project.slug,

            url: `/projects/${project.slug}`

        }));


    // Maintain existing frontend compatibility.

    const project = projects[0] ?? null;


    return {

        id: location.id,

        name: location.name,

        title: location.name,

        slug: location.slug,

        city: location.city,

        state: location.state,

        country: location.country,

        description: location.description,

        type: location.type.toLowerCase(),

        x,

        y,

        hasMapPosition:
            isValidMapPosition(x, y),

        latitude:
            coordinates.latitude,

        longitude:
            coordinates.longitude,

        projects,

        projectCount:
            projects.length,

        project,

        projectSlug:
            project?.slug ?? null,

        displayOrder:
            location.displayOrder,

        published: true

    };

}


// ==========================================
// NORMALIZE LOCATION NAMES
// ==========================================

function normalizeName(value) {

    return String(value ?? "")

        .trim()

        .replace(/\s+/g, " ")

        .toLowerCase();

}


// ==========================================
// CALCULATE PRESENCE STATISTICS
// ==========================================

export function calculatePresenceStatistics(
    locations = []
) {

    const installations = locations.filter(

        location =>
            location.type === "installation"

    );


    const states = new Set();

    const cities = new Set();


    for (const location of installations) {

        const state =
            normalizeName(location.state);

        const city =
            normalizeName(location.city);


        if (state) {

            states.add(state);

        }


        if (city && state) {

            cities.add(`${state}:${city}`);

        }

    }


    const mappedLocations =
        installations.filter(

            location => location.hasMapPosition

        );


    return {

        states: states.size,

        cities: cities.size,

        installations: installations.length,

        mappedLocations: mappedLocations.length

    };

}


// ==========================================
// LOAD PUBLIC LOCATION RECORDS
// ==========================================

async function loadPublicLocations() {

    const records =
        await prisma.installationLocation.findMany({

            where: {

                ...publishedFilter,

                country: {
                    equals: "India",
                    mode: "insensitive"
                },

                OR: [

                    // Headquarters remains independently
                    // available when published.

                    {
                        type: "HEADQUARTERS"
                    },

                    // Independent installation locations.

                    {
                        projects: {
                            none: {}
                        }
                    },

                    // Locations associated with at least
                    // one eligible published project.

                    {

                        projects: {

                            some: {

                                project: {

                                    is: publicProjectWhere

                                }

                            }

                        }

                    }

                ]

            },

            select: locationSelect,

            orderBy: [

                { displayOrder: "asc" },

                { id: "asc" }

            ]

        });


    return records.map(formatLocation);

}


// ==========================================
// COMPLETE INDIA PRESENCE
// ==========================================

export async function getIndiaPresence(
    language = "en"
) {

    const records =
        await loadPublicLocations();


    const headquarters = records.find(

        location =>
            location.type === "headquarters"

    ) ?? null;


    const installations = records.filter(

        location =>
            location.type === "installation"

    );


    const statistics =
        calculatePresenceStatistics(
            installations
        );


    return {

        headquarters,

        locations: installations.filter(

            location =>
                location.hasMapPosition

        ),

        statistics,

        requestedLanguage: language,

        contentLanguage: "en"

    };

}


// ==========================================
// PUBLIC INSTALLATION LOCATIONS
// ==========================================

export async function getPresenceLocations(
    language = "en"
) {

    const result =
        await getIndiaPresence(language);


    return result.locations;

}


// ==========================================
// PUBLIC PRESENCE STATISTICS
// ==========================================

export async function getPresenceStatistics() {

    const records =
        await loadPublicLocations();


    return calculatePresenceStatistics(records);

}
