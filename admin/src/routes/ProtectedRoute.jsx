import {

    Navigate,

    Outlet,

    useLocation

} from "react-router-dom";


import { useAuth } from "../context/AuthContext";


export default function ProtectedRoute({

    permission

}) {

    const {

        isAuthenticated,

        can

    } = useAuth();


    const location = useLocation();


    if (!isAuthenticated) {

        return (

            <Navigate

                to="/login"

                replace

                state={{

                    from:

                        location.pathname +

                        location.search

                }}

            />

        );

    }


    if (permission && !can(permission)) {

        return (

            <Navigate

                to="/access-denied"

                replace

            />

        );

    }


    return <Outlet />;

}