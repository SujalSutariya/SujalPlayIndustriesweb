export const company = {
    name: "Sujal Play Industries",

    established: 2005,

    whatsapp: "919879607352",

    phone: "919898117352",

    email: "sujalplayind@gmail.com",

    address: "Plot no 1303, Industrial Estate, GIDC Palej,Gujarat,India-392220",

    social: {
        instagram: "",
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