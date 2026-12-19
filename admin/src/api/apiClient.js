import axios from "axios";


const API_BASE_URL =

    import.meta.env.VITE_API_BASE_URL;


if (!API_BASE_URL) {

    throw new Error(
        "VITE_API_BASE_URL is missing."
    );

}


const apiClient = axios.create({

    baseURL: API_BASE_URL,

    withCredentials: true,

    timeout: 30000,


    headers: {

        Accept: "application/json"

    }

});


export default apiClient;