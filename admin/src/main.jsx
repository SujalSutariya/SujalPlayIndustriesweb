import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import "@fontsource-variable/plus-jakarta-sans";

import "./styles/global.css";

import App from "./App.jsx";


createRoot(

    document.getElementById("root")

).render(

    <StrictMode>

        <BrowserRouter>

            <App />

            <Toaster

                position="top-right"

                toastOptions={{

                    duration: 3500,

                    style: {

                        fontFamily: "inherit",

                        fontSize: "14px",

                        borderRadius: "12px",

                        padding: "14px 18px"

                    }

                }}

            />

        </BrowserRouter>

    </StrictMode>

);