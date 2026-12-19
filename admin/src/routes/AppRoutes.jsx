import {

    Routes,

    Route,

    Navigate,

    useLocation

} from "react-router-dom";


import {

    LoaderCircle,

    ServerOff

} from "lucide-react";


import { useAuth } from "../context/AuthContext";

import ProtectedRoute from "./ProtectedRoute";


import Login from "../pages/auth/Login";

import Dashboard from "../pages/dashboard/Dashboard";

import AccessDenied from "../pages/auth/AccessDenied";


export default function AppRoutes() {

    const {

        isAuthenticated,

        checking,

        connectionError,

        handleLogin,

        restoreSession

    } = useAuth();


    const location = useLocation();


    const from = location.state?.from;


    const redirectPath =

        typeof from === "string" &&

        from.startsWith("/") &&

        !from.startsWith("//") &&

        !from.includes("\\") &&

        !from.startsWith("/login")

            ? from

            : "/dashboard";


    // ========================================
    // CHECK SESSION
    // ========================================

    if (checking) {

        return (

            <div className="spi-auth-loading">

                <LoaderCircle

                    size={35}

                    className="spi-setup-spin"

                />

                <p>

                    Checking your session...

                </p>

            </div>

        );

    }


    // ========================================
    // BACKEND CONNECTION ERROR
    // ========================================

    if (connectionError) {

        return (

            <div className="spi-auth-loading">

                <ServerOff size={42} />


                <h2>

                    Unable to connect

                </h2>


                <p>

                    Please check your connection

                    and try again.

                </p>


                <button

                    type="button"

                    onClick={restoreSession}

                >

                    Retry connection

                </button>

            </div>

        );

    }


    // ========================================
    // APPLICATION ROUTES
    // ========================================

    return (

        <Routes>


            {/* LOGIN PAGE */}

            <Route

                path="/login"

                element={

                    isAuthenticated

                        ? <Navigate

                            to={redirectPath}

                            replace

                        />

                        : <Login

                            onLogin={handleLogin}

                        />

                }

            />


            {/* AUTHENTICATED ROUTES */}

            <Route element={<ProtectedRoute />}>

                <Route

                    path="/access-denied"

                    element={<AccessDenied />}

                />

            </Route>


            {/* DASHBOARD ROUTES */}

            <Route

                element={

                    <ProtectedRoute

                        permission="dashboard.view"

                    />

                }

            >

                <Route

                    path="/dashboard"

                    element={<Dashboard />}

                />

            </Route>


            {/* DEFAULT ROUTE */}

            <Route

                path="*"

                element={

                    <Navigate

                        to={

                            isAuthenticated

                                ? "/dashboard"

                                : "/login"

                        }

                        replace

                    />

                }

            />

        </Routes>

    );

}