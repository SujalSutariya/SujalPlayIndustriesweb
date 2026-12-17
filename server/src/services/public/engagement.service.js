
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    publicMediaSelect,
    serializePublicMedia
} from "../../utils/publicMedia.js";


// ==========================================
// PUBLICATION PROTECTION
// ==========================================

const publishedFilter = {
    status: "PUBLISHED",
    deletedAt: null
};


const displayOrder = [
    { displayOrder: "asc" },
    { id: "asc" }
];


// ==========================================
// SAFE WEBSITE URL
// ==========================================

function safeWebsiteUrl(value) {

    if (!value) {
        return null;
    }

    try {

        const url = new URL(value);

        if (
            url.protocol !== "https:" ||
            url.username ||
            url.password
        ) {
            return null;
        }

        return url.href;

    } catch {

        return null;

    }

}


// ==========================================
// SAFE INTERNAL OR EXTERNAL LINK
// ==========================================

function safeLink(value) {

    if (!value || typeof value !== "string") {
        return null;
    }

    const link = value.trim();

    if (/[\u0000-\u001F\u007F\\]/.test(link)) {
        return null;
    }

    if (
        link.startsWith("/") &&
        !link.startsWith("//")
    ) {
        return link;
    }

    return safeWebsiteUrl(link);

}


// ==========================================
// PUBLIC IMAGE SERIALIZATION
// ==========================================

function formatPublicImage(media) {

    if (
        !media ||
        media.type !== "IMAGE" ||
        !media.isPublic ||
        media.deletedAt
    ) {
        return null;
    }

    return serializePublicMedia(media);

}


// ==========================================
// CLIENTELE FIELD SELECTION
// ==========================================

const clientSelect = {

    id: true,

    name: true,

    slug: true,

    description: true,

    websiteUrl: true,

    sector: true,

    showOnHomepage: true,

    showOnAbout: true,

    displayOrder: true,

    logo: {
        select: publicMediaSelect
    }

};


// ==========================================
// FORMAT CLIENT
// ==========================================

function formatClient(client) {

    return {

        id: client.id,

        name: client.name,

        slug: client.slug,

        description: client.description,

        sector: client.sector,

        website:
            safeWebsiteUrl(client.websiteUrl),

        logo:
            formatPublicImage(client.logo),

        showOnHomepage:
            client.showOnHomepage,

        showOnAbout:
            client.showOnAbout,

        displayOrder:
            client.displayOrder

    };

}


// ==========================================
// GET PUBLIC CLIENTELE
// ==========================================

export async function getPublicClients({

    limit = 100,

    language = "en",

    placement = "all"

} = {}) {

    const where = {

        ...publishedFilter

    };


    if (placement === "homepage") {

        where.showOnHomepage = true;

    }


    if (placement === "about") {

        where.showOnAbout = true;

    }


    const clients =
        await prisma.client.findMany({

            where,

            select: clientSelect,

            orderBy: displayOrder,

            take: limit

        });


    return {

        requestedLanguage: language,

        contentLanguage: "en",

        items: clients.map(formatClient)

    };

}


// ==========================================
// INDUSTRY FIELD SELECTION
// ==========================================

const industrySelect = {

    id: true,

    name: true,

    slug: true,

    shortDescription: true,

    description: true,

    icon: true,

    linkUrl: true,

    displayOrder: true,

    image: {
        select: publicMediaSelect
    }

};


// ==========================================
// FORMAT INDUSTRY
// ==========================================

function formatIndustry(industry) {

    return {

        id: industry.id,

        name: industry.name,

        slug: industry.slug,

        shortDescription:
            industry.shortDescription,

        description:

            industry.description ??
            industry.shortDescription ??
            null,

        icon:
            industry.icon,

        linkUrl:
            safeLink(industry.linkUrl),

        image:
            formatPublicImage(industry.image),

        displayOrder:
            industry.displayOrder

    };

}


// ==========================================
// GET ALL PUBLIC INDUSTRIES
// ==========================================

export async function getPublicIndustries(

    language = "en"

) {

    const industries =
        await prisma.industry.findMany({

            where: publishedFilter,

            select: industrySelect,

            orderBy: displayOrder

        });


    return {

        requestedLanguage: language,

        contentLanguage: "en",

        items: industries.map(formatIndustry)

    };

}


// ==========================================
// GET INDIVIDUAL INDUSTRY
// ==========================================

export async function getPublicIndustry(

    slug,

    language = "en"

) {

    const industry =
        await prisma.industry.findFirst({

            where: {

                ...publishedFilter,

                slug

            },

            select: industrySelect

        });


    if (!industry) {

        throw ApiError.notFound(

            "The requested industry was not found."

        );

    }


    return {

        ...formatIndustry(industry),

        requestedLanguage: language,

        contentLanguage: "en"

    };

}


// ==========================================
// TESTIMONIAL FIELD SELECTION
// ==========================================

const testimonialSelect = {

    id: true,

    customerName: true,

    designation: true,

    organization: true,

    city: true,

    state: true,

    quote: true,

    rating: true,

    reviewDate: true,

    showOnHomepage: true,

    displayOrder: true,

    image: {

        select: publicMediaSelect

    }

};


// ==========================================
// FORMAT TESTIMONIAL
// ==========================================

function formatTestimonial(testimonial) {

    const rating = testimonial.rating;


    return {

        id: testimonial.id,

        clientName:
            testimonial.customerName,

        designation:
            testimonial.designation,

        organization:
            testimonial.organization,

        city:
            testimonial.city,

        state:
            testimonial.state,

        content:
            testimonial.quote,

        rating:

            Number.isInteger(rating) &&
            rating >= 1 &&
            rating <= 5

                ? rating
                : null,

        photograph:
            formatPublicImage(testimonial.image),

        reviewDate:

            testimonial.reviewDate
                ? testimonial.reviewDate
                    .toISOString()
                    .slice(0, 10)
                : null,

        showOnHomepage:
            testimonial.showOnHomepage,

        displayOrder:
            testimonial.displayOrder

    };

}


// ==========================================
// GET PUBLIC TESTIMONIALS
// ==========================================

export async function getPublicTestimonials({

    limit = 20,

    language = "en",

    placement = "all"

} = {}) {

    const where = {

        ...publishedFilter,

        consentAt: {
            not: null
        }

    };


    if (placement === "homepage") {

        where.showOnHomepage = true;

    }


    const testimonials =
        await prisma.testimonial.findMany({

            where,

            select: testimonialSelect,

            orderBy: displayOrder,

            take: limit

        });


    return {

        requestedLanguage: language,

        contentLanguage: "en",

        items: testimonials.map(formatTestimonial)

    };

}
