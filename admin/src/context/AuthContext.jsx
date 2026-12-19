import {

    createContext,

    useCallback,

    useContext,

    useEffect,

    useRef,

    useState

} from "react";


import toast from "react-hot-toast";


import {

    getCurrentAdmin,

    getAdminPermissions,

    logoutAdmin

} from "../api/auth.api";


import {

    beginAdminSession,

    disableAdminSession,

    waitForSessionRefresh

} from "../api/apiClient";


// ========================================
// AUTHENTICATION CONTEXT
// ========================================

const AuthContext = createContext(null);


// ========================================
// AUTHENTICATION PROVIDER
// ========================================

export function AuthProvider({ children }) {

    const [admin, setAdmin] = useState(null);

    const [permissions, setPermissions] = useState([]);

    const [checking, setChecking] = useState(true);

    const [connectionError, setConnectionError] =
        useState(false);

    const [loggingOut, setLoggingOut] =
        useState(false);


    const operationId = useRef(0);

    const adminRef = useRef(null);

    const logoutRef = useRef(false);


    // ========================================
    // CLEAR FRONTEND SESSION
    // ========================================

    const clearSession = useCallback(() => {

        operationId.current++;

        adminRef.current = null;

        setAdmin(null);

        setPermissions([]);

        setConnectionError(false);

        setChecking(false);

    }, []);


    // ========================================
    // LOAD PROFILE AND PERMISSIONS
    // ========================================

    const restoreSession = useCallback(async () => {

        if (logoutRef.current) return false;


        const currentOperation =
            ++operationId.current;


        setChecking(true);

        setConnectionError(false);


        try {

            const profileResult =
                await getCurrentAdmin();


            if (

                !profileResult.success ||

                !profileResult.data?.admin

            ) {

                throw new Error(
                    "Invalid admin profile response."
                );

            }


            const profile =
                profileResult.data.admin;


            const permissionResult =
                await getAdminPermissions();


            if (

                !permissionResult.success ||

                !Array.isArray(
                    permissionResult.data?.permissions
                ) ||

                permissionResult.data.role !== profile.role

            ) {

                throw new Error(
                    "Invalid admin permission response."
                );

            }


            if (

                operationId.current !== currentOperation

            ) {

                return false;

            }


            adminRef.current = profile;

            setAdmin(profile);

            setPermissions(

                permissionResult.data.permissions

            );


            return true;


        } catch (error) {

            if (

                operationId.current !== currentOperation

            ) {

                return false;

            }


            if (

                error.response?.status === 401 ||

                error.response?.status === 403

            ) {

                disableAdminSession();

                clearSession();

            } else {

                setConnectionError(true);

            }


            return false;


        } finally {

            if (

                operationId.current === currentOperation

            ) {

                setChecking(false);

            }

        }

    }, [clearSession]);


    // ========================================
    // SUCCESSFUL LOGIN
    // ========================================

    const handleLogin = useCallback(async () => {

        beginAdminSession();


        const success = await restoreSession();


        if (success) {

            toast.success(

                "Welcome back!"

            );

        }


        return success;

    }, [restoreSession]);


    // ========================================
    // LOGOUT
    // ========================================

    const handleLogout = useCallback(async () => {

        if (logoutRef.current) return;


        logoutRef.current = true;

        setLoggingOut(true);

        disableAdminSession();


        try {

            await waitForSessionRefresh();

            const result = await logoutAdmin();


            clearSession();


            if (

                result.data?.remoteRevocationConfirmed

            ) {

                toast.success(
                    "Logged out successfully."
                );

            } else {

                toast.error(
                    "Local session cleared. Remote logout was not confirmed."
                );

            }


        } catch (error) {

            if (

                error.response?.data?.code ===
                "LOGOUT_UNAVAILABLE"

            ) {

                clearSession();

                toast.error(
                    "Local session cleared. Remote logout could not be confirmed."
                );

            } else {

                beginAdminSession();

                toast.error(
                    "Unable to complete logout. Please try again."
                );

            }

        } finally {

            logoutRef.current = false;

            setLoggingOut(false);

        }

    }, [clearSession]);


    // ========================================
    // CHECK INDIVIDUAL PERMISSION
    // ========================================

    const can = useCallback(

        permission => {

            return Boolean(

                admin &&

                admin.status === "ACTIVE" &&

                permissions.includes(permission)

            );

        },

        [admin, permissions]

    );


    // ========================================
    // SESSION EXPIRATION LISTENER
    // ========================================

    useEffect(() => {

        function handleExpiration() {

            const wasAuthenticated =
                Boolean(adminRef.current);


            clearSession();


            if (wasAuthenticated) {

                toast.error(

                    "Your session has expired. Please sign in again."

                );

            }

        }


        window.addEventListener(

            "spi-session-expired",

            handleExpiration

        );


        return () => {

            window.removeEventListener(

                "spi-session-expired",

                handleExpiration

            );

        };

    }, [clearSession]);


    // ========================================
    // INITIAL AUTHENTICATION CHECK
    // ========================================

    useEffect(() => {

        restoreSession();


        return () => {

            operationId.current++;

        };

    }, [restoreSession]);


    return (

        <AuthContext.Provider

            value={{

                admin,

                permissions,

                checking,

                connectionError,

                loggingOut,

                isAuthenticated: Boolean(admin),

                handleLogin,

                handleLogout,

                restoreSession,

                can

            }}

        >

            {children}

        </AuthContext.Provider>

    );

}


// ========================================
// AUTHENTICATION HOOK
// ========================================

export function useAuth() {

    const context = useContext(AuthContext);


    if (!context) {

        throw new Error(

            "useAuth must be used inside AuthProvider."

        );

    }


    return context;

}