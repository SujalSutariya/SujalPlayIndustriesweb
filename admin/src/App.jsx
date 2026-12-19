import { useEffect, useState } from "react";

import {

    Routes,

    Route,

    Navigate

} from "react-router-dom";

import toast from "react-hot-toast";

import { LoaderCircle } from "lucide-react";

import Login from "./pages/auth/Login";

import Dashboard from "./pages/dashboard/Dashboard";

import { getCurrentAdmin } from "./api/auth.api";

import "./styles/setup.css";


export default function App() {

    const [admin, setAdmin] = useState(null);

    const [checking, setChecking] = useState(true);

    const [connectionError, setConnectionError] =
        useState(false);


    useEffect(() => {

        let active = true;


        async function checkSession() {

            try {

                const result =
                    await getCurrentAdmin();


                if (

                    active &&

                    result.success &&

                    result.data?.admin

                ) {

                    setAdmin(result.data.admin);

                }

            } catch (error) {

                if (!active) return;


                if (

                    error.response?.status === 401 ||

                    error.response?.status === 403

                ) {

                    setAdmin(null);

                } else {

                    setConnectionError(true);

                }

            } finally {

                if (active) {

                    setChecking(false);

                }

            }

        }


        checkSession();


        return () => {

            active = false;

        };

    }, []);


    function handleLogin(adminData) {

        setAdmin(adminData);

        toast.success("Login successful.");

    }


    function handleLogout() {

        setAdmin(null);

    }


    if (checking) {

        return (

            <div className="spi-auth-loading">

                <LoaderCircle

                    size={35}

                    className="spi-setup-spin"

                />

                <p>Checking your session...</p>

            </div>

        );

    }


    if (connectionError) {

        return (

            <div className="spi-auth-loading">

                <h2>Unable to connect</h2>

                <p>

                    Please check the administration server.

                </p>

                <button

                    type="button"

                    onClick={() => window.location.reload()}

                >

                    Retry connection

                </button>

            </div>

        );

    }


    return (

        <Routes>

            <Route

                path="/login"

                element={

                    admin

                        ? <Navigate
                            to="/dashboard"
                            replace
                        />

                        : <Login
                            onLogin={handleLogin}
                        />

                }

            />


            <Route

                path="/dashboard"

                element={

                    admin

                        ? <Dashboard

                            admin={admin}

                            onLogout={handleLogout}

                        />

                        : <Navigate
                            to="/login"
                            replace
                        />

                }

            />


            <Route

                path="*"

                element={

                    <Navigate

                        to={admin ? "/dashboard" : "/login"}

                        replace

                    />

                }

            />

        </Routes>

    );

}