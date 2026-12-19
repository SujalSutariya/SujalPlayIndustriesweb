import axios from "axios";


const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL;


if (!API_BASE_URL) {

    throw new Error(
        "VITE_API_BASE_URL is missing."
    );

}


// ========================================
// AXIOS CONFIGURATION
// ========================================

const config = {

    baseURL: API_BASE_URL,

    withCredentials: true,

    timeout: 30000,

    headers: {

        Accept: "application/json"

    }

};


const apiClient = axios.create(config);


// Dedicated client without response interceptors.

const refreshClient = axios.create(config);


let refreshPromise = null;

let sessionVersion = 0;

let refreshVersion = 0;

let refreshEnabled = true;


// ========================================
// SESSION STATE MANAGEMENT
// ========================================

export function beginAdminSession() {

    sessionVersion++;

    refreshEnabled = true;

}


export function disableAdminSession() {

    sessionVersion++;

    refreshEnabled = false;

}


export async function waitForSessionRefresh() {

    if (refreshPromise) {

        try {

            await refreshPromise;

        } catch {

            // Logout can continue after a failed refresh.

        }

    }

}


function notifySessionExpired() {

    disableAdminSession();

    window.dispatchEvent(

        new Event("spi-session-expired")

    );

}


// ========================================
// COORDINATED SESSION REFRESH
// ========================================

export function refreshSessionOnce() {

    if (!refreshEnabled) {

        return Promise.reject(

            new Error("Session refresh is disabled.")

        );

    }


    if (!refreshPromise) {

        const currentVersion = sessionVersion;


        refreshPromise = refreshClient

            .post("/auth/refresh", {})

            .then(response => {

                if (

                    currentVersion !== sessionVersion ||

                    !refreshEnabled

                ) {

                    throw new Error(
                        "Session has changed."
                    );

                }


                refreshVersion++;


                return response.data;

            })

            .catch(error => {

                if (

                    currentVersion === sessionVersion &&

                    [401, 403].includes(

                        error.response?.status

                    )

                ) {

                    notifySessionExpired();

                }


                throw error;

            })

            .finally(() => {

                refreshPromise = null;

            });

    }


    return refreshPromise;

}


// ========================================
// REQUEST INTERCEPTOR
// ========================================

apiClient.interceptors.request.use(

    request => {

        request._sessionVersion ??= sessionVersion;

        request._refreshVersion ??= refreshVersion;

        return request;

    }

);


// ========================================
// RESPONSE INTERCEPTOR
// ========================================

apiClient.interceptors.response.use(

    response => response,


    async error => {

        const original = error.config;

        const status = error.response?.status;

        const code = error.response?.data?.code;


        if (!original) {

            return Promise.reject(error);

        }


        const excludedRoutes = [

            "/auth/login",

            "/auth/logout",

            "/auth/refresh"

        ];


        if (excludedRoutes.includes(original.url)) {

            return Promise.reject(error);

        }


        if (

            original._sessionVersion !== sessionVersion

        ) {

            return Promise.reject(error);

        }


        // Account suspension or deactivation.

        if (

            status === 403 &&

            code === "ADMIN_ACCESS_DENIED"

        ) {

            notifySessionExpired();

            return Promise.reject(error);

        }


        // Ordinary permission errors should not log out
        // an otherwise authenticated administrator.

        if (

            status !== 401 ||

            !refreshEnabled ||

            !["AUTH_REQUIRED", "INVALID_SESSION"]
                .includes(code)

        ) {

            return Promise.reject(error);

        }


        // Prevent infinite refresh attempts.

        if (original._retry) {

            notifySessionExpired();

            return Promise.reject(error);

        }


        original._retry = true;


        try {

            if (

                original._refreshVersion === refreshVersion

            ) {

                await refreshSessionOnce();

            }


            if (

                !refreshEnabled ||

                original._sessionVersion !== sessionVersion

            ) {

                return Promise.reject(error);

            }


            return apiClient(original);

        } catch (refreshError) {

            return Promise.reject(refreshError);

        }

    }

);


export default apiClient;