// Filenames are relative to client/public/home/.
// Publish only confirmed client relationships and authorized logos.
export const clients = [
    {
        name: "Aditya Birla Group",
        logo: "clients/Aditya_Birla_Group_Logo.svg.webp",
        published: true
    },
    {
        name: "Torrent Power",
        logo: "clients/torrent power.png",
        published: true
    },
    {
        name: "GNFC",
        logo: "clients/GNFC.png",
        published: true
    },
    {
        name: "ambujacement",
        logo: "clients/ambujacement.png",
        published: true
    },
    {
        name: "beil",
        logo: "clients/beil_logo.png",
        published: true
    },
    {
        name: "cadilla",
        logo: "clients/Cadilla_logo.jpg",
        published: true
    },
    {
        name: "deepakfertilizer",
        logo: "clients/Deepak_3_Line_Logo_E.webp",
        published: true
    },
    {
        name: "godrejproperties",
        logo: "clients/GODREJ (2).png",
        published: true
    },
    {
        name: "gacl",
        logo: "clients/Gujarat Alkalies and Chemicals Limited Logo.jpg",
        published: true
    },
    {
        name: "gujaratguardianltd",
        logo: "clients/gujaratguardian.png",
        published: true
    },
    {
        name: "l&t",
        logo: "clients/L&T.png",
        published: true
    },
    {
        name: "lupin",
        logo: "clients/lupin.jpg",
        published: true
    },
    {
        name: "ONGC",
        logo: "clients/ongc.png",
        published: true
    },
    {
        name: "PCBL",
        logo: "clients/pcbl.png",
        published: true
    },
    {
        name: "polycab",
        logo: "clients/polycab.jpg",
        published: true
    },
    {
        name: "reliance",
        logo: "clients/Reliance-Industries-Limited-RIL.png",
        published: true
    },
    {
        name: "tata",
        logo: "clients/Tata_logo.svg.png",
        published: true
    },
    {
        name: "7x",
        logo: "clients/7xgroup.jpg",
        published: true
    },
    {
        name: "BAPS",
        logo: "clients/BAPS.png",
        published: true
    },
    {
        name: "GURUKUL",
        logo: "clients/gurukul_org_logo.jpeg",
        published: true
    },
    {
        name: "IRMA",
        logo: "clients/Institute_of_Rural_Management_Anand_Logo.svg.png",
        published: true
    },
    {
        name: "LOVESPORT",
        logo: "clients/lovesport.jpeg",
        published: true
    },
    {
        name: "sahjanand",
        logo: "clients/sahajnand.jpg",
        published: true
    },
    {
        name: "Shivalikgroup",
        logo: "clients/shivalik.jpg",
        published: true
    },
    {
        name: "Sharnamgroup",
        logo: "clients/sharnam.jpg",
        published: true
    },
    {
        name: "indianarmy",
        logo: "clients/Badge_of_the_Indian_Air_Force.svg.png",
        published: true
    },
    {
        name: "govtofgujarat",
        logo: "clients/govtofgujarat.png",
        published: true
    },
    {
        name: "gujratpolice",
        logo: "clients/gujaratpolice.png",
        published: true
    },

    

    
];
// Use a geographically appropriate, approved India map for public display.
// x and y are percentages measured on THAT image, from its top-left corner.
export const presence = { map: "", locations: [] };
// Example format only (not an actual installation):
// { id: "site-1", city: "City", state: "State", x: 25, y: 50 }
// Use a unique id per completed installation. Add verified records only.
export const testimonials = [
    {
        id: "review-001",
        name: "Customer Name",
        organization: "Organization Name",
        city: "Gujarat",
        quote: "Sample customer feedback for layout and design testing.",
        rating: 5,
        published: import.meta.env.DEV
    },
    {
        id: "review-002",
        name: "Customer Name",
        organization: "School / Institution",
        city: "Gujarat",
        quote: "Sample testimonial to preview the customer review carousel.",
        rating: 5,
        published: import.meta.env.DEV
    },
    {
        id: "review-003",
        name: "Customer Name",
        organization: "Corporate Company",
        city: "Gujarat",
        quote: "Sample feedback to test the testimonial design and navigation.",
        rating: 5,
        published: import.meta.env.DEV
    }
];
export const projects = [];
// { id: "project-1", title: "Project title", client: "Company", city: "City", image: "project.webp", published: true }
export const industryImages = { schools: "", corporate: "", residential: "", government: "", resorts: "", recreation: "" };
