
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {

    publicMediaSelect,

    serializePublicMedia

} from "../../utils/publicMedia.js";


// ==========================================
// PUBLIC WEBSITE PAGE KEYS
// ==========================================

const publicPageKeys = [

    "home",

    "products",

    "projects",

    "about",

    "gallery",

    "contact"

];


// ==========================================
// PUBLIC SEO FIELDS
// ==========================================

const publicSeoSelect = {

    pageKey: true,

    pagePath: true,

    metaTitle: true,

    metaDescription: true,

    canonicalUrl: true,

    ogTitle: true,

    ogDescription: true,

    allowIndexing: true,

    allowFollowing: true,

    ogImage: {

        select: publicMediaSelect

    }

};


// ==========================================
// FORMAT SEO INFORMATION
// ==========================================

function formatSeo(page) {

    return {

        pageKey: page.pageKey,

        pagePath: page.pagePath,

        title: page.metaTitle,

        description:
            page.metaDescription,

        canonicalUrl:
            page.canonicalUrl,

        openGraph: {

            title:
                page.ogTitle || page.metaTitle,

            description:
                page.ogDescription ||
                page.metaDescription,

            image:
                serializePublicMedia(page.ogImage)

        },

        robots: {

            index: page.allowIndexing,

            follow: page.allowFollowing

        }

    };

}


// ==========================================
// RETRIEVE ALL PUBLIC SEO SETTINGS
// ==========================================

export async function getPublicSeoPages() {

    const pages =
        await prisma.seoPage.findMany({

            where: {

                pageKey: {

                    in: publicPageKeys

                }

            },

            select: publicSeoSelect,

            orderBy: {

                pageKey: "asc"

            }

        });

    return pages.map(formatSeo);

}


// ==========================================
// RETRIEVE INDIVIDUAL PAGE SEO
// ==========================================

export async function getPublicSeoPage(pageKey) {

    if (!publicPageKeys.includes(pageKey)) {

        throw ApiError.notFound(
            "SEO information for this page was not found."
        );

    }

    const page =
        await prisma.seoPage.findUnique({

            where: {
                pageKey
            },

            select: publicSeoSelect

        });

    if (!page) {

        throw ApiError.notFound(
            "SEO information for this page was not found."
        );

    }

    return formatSeo(page);

}
