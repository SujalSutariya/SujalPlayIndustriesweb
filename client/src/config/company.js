export const company = {
    name: "Sujal Play Industries",

    established: 2005,

    whatsapp: "919879607352",

    phone: "+91 98796 07352",

    alternatePhone: "+91 98981 17352",

    email: "sujalplayind@gmail.com",

    address: "Plot No. 1303, Bharuch, Gujarat, India",

    businessHours: "9.00 AM - 5.00 PM",

    social: {
        instagram: "https://www.instagram.com/sujalplayindustries/",
        facebook: "",
        linkedin: "",
        youtube: ""
    }
};

export function getWhatsAppURL(message) {

    const number = company.whatsapp.replace(/\D/g, "");

    if (!/^91\d{10}$/.test(number)) {
        return "";
    }

    return `https://wa.me/${number}?text=${
        encodeURIComponent(message)
    }`;
}
export const companyLocation = {
    name: "Sujal Play Industries",

    address: "Plot No. 1303, Bharuch, Gujarat, India",

    googleMapsURL:
        "https://www.google.com/maps/search/?api=1&query=Sujal+Play+Industries+Bharuch",

    directionsURL:
        "https://www.google.com/maps/dir/?api=1&destination=Sujal+Play+Industries+Bharuch",

    googleMapsEmbedURL:
         "https://maps.google.com/maps?q=Sujal%20Play%20Industries%2C%20Bharuch%2C%20Gujarat&t=&z=17&ie=UTF8&iwloc=&output=embed",
};