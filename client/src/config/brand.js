const asset = (file) =>
    `${import.meta.env.BASE_URL}brand/${file}`;

export const brand = {

    name: "Sujal Play Industries",

    tagline: "Khushiyon ka Khajana",

    phone: "+91 98796 07352",

    motto: "Play. Learn. Grow.",

    logo: asset("logo.png"),

    footerLogo: asset("logo-white.png"),

    companyProfile: asset("company-profile.pdf"),

    profileAvailable: true,

    catalogue: asset("product-catalogue.pdf"),

    catalogueAvailable: true,

    established: 2005

};