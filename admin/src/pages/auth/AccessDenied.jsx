import { Link } from "react-router-dom";

import {

    ShieldAlert,

    ArrowLeft

} from "lucide-react";

import { useAuth } from "../../context/AuthContext";


export default function AccessDenied() {

    const {

        admin,

        can,

        handleLogout,

        loggingOut

    } = useAuth();


    return (

        <main className="spi-setup">

            <section className="spi-setup-card">

                <div className="spi-setup-brand">

                    <div className="spi-setup-logo">

                        SPI<span>.</span>

                    </div>

                    <ShieldAlert size={32} />

                </div>


                <div className="spi-setup-content">

                    <p className="spi-setup-company">

                        ERROR 403

                    </p>


                    <h1>

                        Access

                        <br />

                        <span>Denied.</span>

                    </h1>


                    <p className="spi-setup-description">

                        Your current account does not have

                        permission to access this section.

                    </p>

                </div>


                <div className="spi-setup-server">

                    <ShieldAlert size={22} />

                    <div>

                        <strong>

                            {admin?.role?.replaceAll("_", " ")}

                        </strong>

                        <p>{admin?.email}</p>

                    </div>

                </div>


                {can("dashboard.view") ? (

                    <Link

                        to="/dashboard"

                        className="spi-setup-button"

                    >

                        <ArrowLeft size={18} />

                        Back to dashboard

                    </Link>

                ) : (

                    <button

                        type="button"

                        onClick={handleLogout}

                        disabled={loggingOut}

                        className="spi-setup-button"

                    >

                        Sign out

                    </button>

                )}

            </section>

        </main>

    );

}