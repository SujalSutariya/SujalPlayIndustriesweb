
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    publicMediaSelect,
    serializePublicMedia
} from "../../utils/publicMedia.js";


// ==========================================
// EXPLICIT PUBLIC COMPANY FIELDS
// ==========================================

const publicCompanySelect = {

    companyName: true,
    tagline: true,
    motto: true,
    establishedYear: true,
    proprietorName: true,

    companyDescription: true,
    footerDescription: true,

    phone: true,
    alternatePhone: true,
    whatsapp: true,

    email: true,
    alternateEmail: true,

    address: true,
    city: true,
    state: true,
    postalCode: true,
    country: true,

    googleMapsUrl: true,
    directionsUrl: true,
    googleMapsEmbedUrl: true,

    latitude: true,
    longitude: true,

    instagramUrl: true,
    facebookUrl: true,
    linkedinUrl: true,
    youtubeUrl: true,

    businessHours: true,

    defaultLanguage: true,
    enabledLanguages: true,

    showContactBar: true,
    showWhatsApp: true,
    showCatalogue: true,

    logo: {
        select: publicMediaSelect
    },

    footerLogo: {
        select: publicMediaSelect
    },

    favicon: {
        select: publicMediaSelect
    },

    indiaMap: {
        select: publicMediaSelect
    }

};


// ==========================================
// LOAD COMPANY SETTINGS
// ==========================================

async function loadCompanySettings() {

    const settings =
        await prisma.companySettings.findUnique({

            where: {
                id: "main"
            },

            select: publicCompanySelect

        });

    if (!settings) {

        throw ApiError.unavailable(
            "Company information is temporarily unavailable."
        );

    }

    return settings;

}


// ==========================================
// FORMAT CONTACT INFORMATION
// ==========================================

function formatContact(settings) {

    return {

        phone: settings.phone,

        alternatePhone:
            settings.alternatePhone,

        whatsapp: settings.whatsapp,

        email: settings.email,

        alternateEmail:
            settings.alternateEmail,

        address: {

            fullAddress: settings.address,

            city: settings.city,

            state: settings.state,

            postalCode: settings.postalCode,

            country: settings.country

        },

        location: {

            googleMapsUrl:
                settings.googleMapsUrl,

            directionsUrl:
                settings.directionsUrl,

            embedUrl:
                settings.googleMapsEmbedUrl,

            latitude:
                settings.latitude == null
                    ? null
                    : Number(settings.latitude),

            longitude:
                settings.longitude == null
                    ? null
                    : Number(settings.longitude)

        },

        businessHours:
            settings.businessHours ?? {}

    };

}


// ==========================================
// FORMAT BRANDING
// ==========================================

function formatBranding(settings) {

    return {

        companyName: settings.companyName,

        tagline: settings.tagline,

        motto: settings.motto,

        logo:
            serializePublicMedia(settings.logo),

        footerLogo:
            serializePublicMedia(settings.footerLogo),

        favicon:
            serializePublicMedia(settings.favicon),

        indiaMap:
            serializePublicMedia(settings.indiaMap)

    };

}


// ==========================================
// FORMAT SOCIAL MEDIA
// ==========================================

function formatSocial(settings) {

    return {

        instagram: settings.instagramUrl,

        facebook: settings.facebookUrl,

        linkedin: settings.linkedinUrl,

        youtube: settings.youtubeUrl

    };

}


// ==========================================
// FORMAT WEBSITE PREFERENCES
// ==========================================

function formatPreferences(settings) {

    const supportedLanguages = [
        "en",
        "hi",
        "gu"
    ];

    const enabledLanguages =
        Array.isArray(settings.enabledLanguages)
            ? [...new Set(
                settings.enabledLanguages.filter(
                    language =>
                        supportedLanguages.includes(language)
                )
            )]
            : [];

    if (enabledLanguages.length === 0) {
        enabledLanguages.push("en");
    }

    const defaultLanguage =
        enabledLanguages.includes(
            settings.defaultLanguage
        )
            ? settings.defaultLanguage
            : enabledLanguages[0];

    return {

        defaultLanguage,

        enabledLanguages,

        showContactBar:
            settings.showContactBar,

        showWhatsApp:
            settings.showWhatsApp,

        showCatalogue:
            settings.showCatalogue

    };

}


// ==========================================
// COMPLETE PUBLIC COMPANY INFORMATION
// ==========================================

export async function getCompanyInformation() {

    const settings =
        await loadCompanySettings();

    return {

        companyName: settings.companyName,

        establishedYear:
            settings.establishedYear,

        proprietorName:
            settings.proprietorName,

        description:
            settings.companyDescription,

        footerDescription:
            settings.footerDescription,

        branding:
            formatBranding(settings),

        contact:
            formatContact(settings),

        social:
            formatSocial(settings),

        preferences:
            formatPreferences(settings)

    };

}


// ==========================================
// INDIVIDUAL COMPANY SERVICES
// ==========================================

export async function getCompanyContact() {

    const settings =
        await loadCompanySettings();

    return formatContact(settings);

}


export async function getCompanyBranding() {

    const settings =
        await loadCompanySettings();

    return formatBranding(settings);

}


export async function getCompanySocial() {

    const settings =
        await loadCompanySettings();

    return formatSocial(settings);

}
