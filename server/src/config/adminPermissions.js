// ========================================
// AVAILABLE SYSTEM PERMISSIONS
// ========================================

export const PERMISSIONS = Object.freeze({

    DASHBOARD_VIEW: "dashboard.view",

    PRODUCTS_VIEW: "products.view",

    PRODUCTS_MANAGE: "products.manage",

    CATEGORIES_VIEW: "categories.view",

    CATEGORIES_MANAGE: "categories.manage",

    MEDIA_VIEW: "media.view",

    MEDIA_MANAGE: "media.manage",

    GALLERY_MANAGE: "gallery.manage",

    PROJECTS_MANAGE: "projects.manage",

    CLIENTELE_MANAGE: "clientele.manage",

    TESTIMONIALS_MANAGE: "testimonials.manage",

    INDUSTRIES_MANAGE: "industries.manage",

    PRESENCE_MANAGE: "presence.manage",

    CONTENT_MANAGE: "content.manage",

    DOCUMENTS_MANAGE: "documents.manage",

    SEO_MANAGE: "seo.manage",

    ENQUIRIES_VIEW: "enquiries.view",

    ENQUIRIES_MANAGE: "enquiries.manage",

    FOLLOWUPS_MANAGE: "followups.manage",

    SETTINGS_VIEW: "settings.view",

    SETTINGS_MANAGE: "settings.manage",

    ADMINS_VIEW: "admins.view",

    ADMINS_MANAGE: "admins.manage",

    AUDIT_VIEW: "audit.view"

});


// ========================================
// ROLE-BASED PERMISSIONS
// ========================================

export const ROLE_PERMISSIONS = Object.freeze({

    SUPER_ADMIN: Object.freeze(

        Object.values(PERMISSIONS)

    ),


    CONTENT_MANAGER: Object.freeze([

        PERMISSIONS.DASHBOARD_VIEW,

        PERMISSIONS.PRODUCTS_VIEW,

        PERMISSIONS.PRODUCTS_MANAGE,

        PERMISSIONS.CATEGORIES_VIEW,

        PERMISSIONS.CATEGORIES_MANAGE,

        PERMISSIONS.MEDIA_VIEW,

        PERMISSIONS.MEDIA_MANAGE,

        PERMISSIONS.GALLERY_MANAGE,

        PERMISSIONS.PROJECTS_MANAGE,

        PERMISSIONS.CLIENTELE_MANAGE,

        PERMISSIONS.TESTIMONIALS_MANAGE,

        PERMISSIONS.INDUSTRIES_MANAGE,

        PERMISSIONS.PRESENCE_MANAGE,

        PERMISSIONS.CONTENT_MANAGE,

        PERMISSIONS.DOCUMENTS_MANAGE,

        PERMISSIONS.SEO_MANAGE

    ]),


    SALES_MANAGER: Object.freeze([

        PERMISSIONS.DASHBOARD_VIEW,

        PERMISSIONS.ENQUIRIES_VIEW,

        PERMISSIONS.ENQUIRIES_MANAGE,

        PERMISSIONS.FOLLOWUPS_MANAGE

    ])

});


// ========================================
// VERIFY PERMISSION EXISTS
// ========================================

export function isKnownPermission(permission) {

    return Object.values(PERMISSIONS)
        .includes(permission);

}


// ========================================
// GET ROLE PERMISSIONS
// ========================================

export function getRolePermissions(role) {

    if (

        typeof role !== "string" ||

        !Object.hasOwn(ROLE_PERMISSIONS, role)

    ) {

        return [];

    }


    return [...ROLE_PERMISSIONS[role]];

}


// ========================================
// CHECK ROLE PERMISSION
// ========================================

export function hasPermission(
    role,
    permission
) {

    if (!isKnownPermission(permission)) {

        return false;

    }


    return getRolePermissions(role)

        .includes(permission);

}