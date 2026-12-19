import { AuthProvider } from "./context/AuthContext";

import AppRoutes from "./routes/AppRoutes";

import "./styles/setup.css";


export default function App() {

    return (

        <AuthProvider>

            <AppRoutes />

        </AuthProvider>

    );

}