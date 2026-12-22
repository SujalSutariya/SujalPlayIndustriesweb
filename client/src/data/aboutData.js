
const localPhotos=import.meta.glob("/public/about/*",{eager:true,query:"?url",import:"default"});
const asset = file => localPhotos["/public/about/"+file] || "";

export const aboutData = {

    established: 2005,

    proprietor: "Mr. Balvant Sutariya",

    designation: "Proprietor",

    hero: {
        image: asset("factory-exterior.webp"),
        kicker: "ENGINEERING HAPPINESS SINCE 2005",
        title: "Built with Passion.",
        highlight: "Designed for Generations.",
        description:
            "Creating spaces where children play, communities connect and healthier lifestyles begin."
    },

    introduction: [
        "Established in the year 2005, Sujal Play Industries is a renowned manufacturer of a wide range of playground, outdoor fitness and recreational equipment. Our extensive product range includes Multi Playground Equipment, Outdoor Swings, Playground Slides, Kids' Climbers, See-Saws, Merry-Go-Rounds and various recreational solutions.",

        "Situated in Bharuch, Gujarat, India, we have a well-established and fully functional manufacturing facility that enables us to develop quality products with a focus on durability, functionality and safety.",

        "Our company is supported by a team of dedicated, skilled and experienced professionals who work with commitment to achieve our organizational goals and fulfill customer requirements within the stipulated time frame.",

        "Equipped with modern machinery, essential manufacturing tools and well-organized production units, our infrastructure enables us to maintain quality throughout the manufacturing process while ensuring efficient production and timely completion of orders.",

        "Our customer-centric approach, commitment to quality and ability to provide practical, customized solutions have helped us build lasting relationships with customers across various sectors.",

        "Sujal Play Industries is a sole proprietorship firm managed under the leadership of Mr. Balvant Sutariya (Proprietor), whose experience, dedication and vision have contributed to establishing the company's position in the playground and recreational equipment industry."
    ],

    statistics: [
        {
            value: "2005",
            label: "Year of Establishment"
        },
        {
            value: "20+",
            label: "Years of Experience"
        },
        {
            value: "In-house",
            label: "Manufacturing"
        },
        {
            value: "India",
            label: "Market Focus"
        }
    ],

    facilities: [
        {
            number: "01",
            title: "Our Office",
            subtitle: "Where ideas and relationships begin.",
            image: asset("office-exterior.webp"),
            description:
                "Our office serves as the central point for customer communication, project planning, design coordination and business operations."
        },
        {
            number: "02",
            title: "Our Manufacturing Facility",
            subtitle: "Where ideas become reality.",
            image: asset("factory-interior.webp"),
            description:
                "Our in-house manufacturing facility is supported by skilled professionals, modern machinery and organized production units."
        }
    ],

    journey: [
        {
            year: "2005",
            title: "The Beginning",
            description:
                "Establishment of Sujal Play Industries in Bharuch, Gujarat."
        },
        {
            year: "Foundation",
            title: "Building Expertise",
            description:
                "Developing manufacturing capabilities, skilled manpower and product knowledge."
        },
        {
            year: "Growth",
            title: "Expanding Our Range",
            description:
                "Offering diverse playground, fitness and recreational equipment solutions."
        },
        {
            year: "Today",
            title: "Continuing Our Commitment",
            description:
                "Delivering quality-focused products and customized solutions with over two decades of industry experience."
        }
    ],

    infrastructure: {
        heading: "Behind Every Product.",
        image: asset("factory-interior.webp"),

        paragraphs: [
            "At Sujal Play Industries, our manufacturing infrastructure forms the foundation of our commitment to quality and reliability.",

            "Our well-equipped facility in Bharuch, Gujarat, is supported by modern machinery, manufacturing tools and skilled technical professionals. Our production activities are organized into dedicated units to ensure smooth operations, efficient manufacturing and timely completion of projects.",

            "From raw material selection and fabrication to assembly, surface finishing and final inspection, attention is given to every stage of the manufacturing process.",

            "Our in-house manufacturing capabilities also allow us to develop customized equipment according to customer requirements, available space and project applications."
        ],

        units: [
            {
                number: "01",
                title: "Modern Machinery",
                image: asset("machinery.webp"),
                description:
                    "Manufacturing tools and machinery supporting efficient production."
            },
            {
                number: "02",
                title: "Fabrication & Assembly",
                image: asset("manufacturing.webp"),
                description:
                    "Skilled workmanship with attention to structural strength and assembly."
            },
            {
                number: "03",
                title: "Surface Finishing",
                image: asset("finishing.webp"),
                description:
                    "Quality finishing and PU colour coating for a refined product appearance."
            },
            {
                number: "04",
                title: "Finished Equipment",
                image: asset("finished-products.webp"),
                description:
                    "Finished products prepared for dispatch and installation."
            }
        ]
    },

    leadership: {
        name: "Mr. Balvant Sutariya",
        designation: "Proprietor",
        image: asset("proprietor.webp"),
        description:
            "Under the leadership of Mr. Balvant Sutariya, Sujal Play Industries continues to focus on manufacturing excellence, customer satisfaction and long-term business relationships. His dedication and experience have contributed to the company's growth and established position in the playground equipment industry."
    },

    purpose: [
        {
            number: "01",
            type: "vision",
            title: "Our Vision",
            description:
                "To revolutionize the approach to public health, fitness and recreation by creating accessible spaces that encourage physical activity, support preventive healthcare and improve people's quality of life."
        },
        {
            number: "02",
            type: "mission",
            title: "Our Mission",
            description:
                "To manufacture a diverse range of customized, made-to-order playground and outdoor fitness equipment by combining thoughtful design, modern manufacturing capabilities, quality materials and skilled workmanship."
        },
        {
            number: "03",
            type: "goal",
            title: "Our Goal",
            description:
                "To provide functional, enjoyable and quality-focused equipment that helps children, families and communities lead healthier and more active lifestyles while retaining the joy and excitement of play."
        }
    ],

    philosophy: {
        image: asset("play-learn-grow.webp"),

        paragraphs: [
            "At Sujal Play Industries, we believe that playgrounds are more than spaces for entertainment. They are environments where children discover, learn, develop and grow.",

            "Our playground equipment is designed to encourage both the physical and mental development of children while creating opportunities for social interaction, imagination and active play.",

            "Children's safety is our foremost priority. Our experienced technical professionals focus on the selection of quality raw materials, manufacturing processes, structural strength and product finishing to create equipment with safety and durability in mind.",

            "For us, playground equipment manufacturing is not just a business — it is our passion."
        ],

        slogan: "Khushiyon Ka Khazana..."
    }
};
