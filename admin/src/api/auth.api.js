import apiClient from "./apiClient";


// ========================================
// LOGIN
// ========================================

export async function loginAdmin(credentials) {

    const response = await apiClient.post(

        "/auth/login",

        credentials

    );

    return response.data;

}


// ========================================
// CURRENT ADMIN PROFILE
// ========================================

export async function getCurrentAdmin() {

    const response = await apiClient.get(

        "/auth/me"

    );

    return response.data;

}


// ========================================
// REFRESH SESSION
// ========================================

export async function refreshAdminSession() {

    const response = await apiClient.post(

        "/auth/refresh",

        {}

    );

    return response.data;

}


// ========================================
// LOGOUT
// ========================================

export async function logoutAdmin() {

    const response = await apiClient.post(

        "/auth/logout",

        {}

    );

    return response.data;

}


// ========================================
// ADMIN PERMISSIONS
// ========================================

export async function getAdminPermissions() {

    const response = await apiClient.get(

        "/permissions"

    );

    return response.data;

}