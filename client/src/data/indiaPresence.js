
export const indiaPresence = {

    map: `${import.meta.env.BASE_URL}home/india-map.svg`,

    headquarters: {

        id: "spi-headquarters",

        city: "Bharuch",

        state: "Gujarat",

        title: "Sujal Play Industries",

        type: "headquarters",

        x: 19,

        y: 48,

        description:
            "Manufacturing facility and office.",

        published: true

    },

    locations: [

        /*
        Add your actual installation locations here.

        Example record structure:

        {   
            id: "location-001",
            city: "City Name",
            state: "State Name",
            x: 30,
            y: 40,
            description: "Project description",
            projectSlug: "",
            published: true
        }

        */
       {
        id: "location-001",
        city: "Bhavnagar",
        state: "Gujarat",
        x: 16.5,
        y: 48,
        description: "Playground equipment installation.",
        projectSlug: "",
        published: true
    },

    {
        id: "location-002",
        city: "Mumbai",
        state: "Maharashtra",
        x: 20,
        y: 59,
        description: "Outdoor playground and fitness equipment installation.",
        projectSlug: "",
        published: true
    },

    {
        id: "location-003",
        city: "Bhubaneswar",
        state: "Odisha",
        x: 65,
        y: 53,
        description: "Outdoor recreational equipment installation.",
        projectSlug: "",
        published: true
    },

    {
        id: "location-004",
        city: "Jaipur",
        state: "Rajasthan",
        x: 29,
        y: 32,
        description: "Playground and outdoor fitness project.",
        projectSlug: "",
        published: true
    }

    ]

};


export function getInstallationLocations() {

    return indiaPresence.locations.filter(
        (location) => location.published
    );

}


export function getPresenceStatistics() {

    const locations = getInstallationLocations();

    const states = new Set(
        locations.map(
            (location) =>
                location.state.trim().toLowerCase()
        )
    );

    const cities = new Set(
        locations.map(
            (location) =>
                `${location.city},${location.state}`
                    .trim()
                    .toLowerCase()
        )
    );

    return {

        states: states.size,

        cities: cities.size,

        locations: locations.length

    };

}
