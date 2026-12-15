// Filenames are relative to client/public/home/.
// Publish only confirmed client relationships and authorized logos.
export const clients = [
  { name: "Aditya Birla Group", logo: "home\Aditya_Birla_Group_Logo.svg.webp", published: true},
  { name: "Torrent Power", logo: "", published: false },
  { name: "GNFC", logo: "A:\SujalPlayIndustriesweb\client\public\home\download.png", published: true },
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
