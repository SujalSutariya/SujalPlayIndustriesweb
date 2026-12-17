
import {
    API_CONFIG
} from "../../constants/api.constants.js";


export function getPublicSystemInfo() {

    return {

        name: API_CONFIG.NAME,

        version: API_CONFIG.VERSION,

        status: "available",

        defaultLanguage:
            API_CONFIG.DEFAULT_LANGUAGE,

        supportedLanguages:
            API_CONFIG.SUPPORTED_LANGUAGES

    };

}
