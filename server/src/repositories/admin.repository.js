import { prisma } from "../config/database.js";


// ========================================
// ADMIN ROLE CONSTANTS
// ========================================

export const ADMIN_ROLES = Object.freeze({

    SUPER_ADMIN: "SUPER_ADMIN",

    CONTENT_MANAGER: "CONTENT_MANAGER",

    SALES_MANAGER: "SALES_MANAGER"

});


// ========================================
// ADMIN STATUS CONSTANTS
// ========================================

export const ADMIN_STATUS = Object.freeze({

    ACTIVE: "ACTIVE",

    INACTIVE: "INACTIVE",

    SUSPENDED: "SUSPENDED"

});


// ========================================
// ADMIN PROFILE SELECTION
// ========================================

const ADMIN_SELECT = {

    id: true,

    authUserId: true,

    name: true,

    email: true,

    role: true,

    status: true

};


// ========================================
// UUID VALIDATION
// ========================================

function isValidUUID(value) {

    return (

        typeof value === "string" &&

        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            value
        )

    );

}


// ========================================
// FIND ADMIN BY AUTH USER ID
// ========================================

export async function findAdminByAuthUserId(
    authUserId
) {

    if (!isValidUUID(authUserId)) {

        return null;

    }

    return prisma.adminUser.findUnique({

        where: {
            authUserId
        },

        select: ADMIN_SELECT

    });

}


// ========================================
// FIND ACTIVE ADMIN
// ========================================

export async function findActiveAdminByAuthUserId(
    authUserId
) {

    const admin = await findAdminByAuthUserId(
        authUserId
    );

    if (!admin) {

        return null;

    }

    if (admin.status !== ADMIN_STATUS.ACTIVE) {

        return null;

    }

    return admin;

}


// ========================================
// FIND ADMIN BY INTERNAL ID
// ========================================

export async function findAdminById(id) {

    if (!isValidUUID(id)) {

        return null;

    }

    return prisma.adminUser.findUnique({

        where: {
            id
        },

        select: ADMIN_SELECT

    });

}