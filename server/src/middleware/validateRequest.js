
import { ApiError } from "../utils/ApiError.js";


export function validateRequest(schemas = {}) {

    return (req, res, next) => {

        const validated = {};


        for (const source of [

            "body",

            "query",

            "params"

        ]) {

            const schema = schemas[source];

            if (!schema) continue;


            const result = schema.safeParse(
                req[source]
            );


            if (!result.success) {

                const details =
                    result.error.issues.map(issue => ({

                        field: [
                            source,
                            ...issue.path
                        ].join("."),

                        message: issue.message

                    }));


                return next(

                    ApiError.validation(

                        "Please check the submitted information.",

                        details

                    )

                );

            }


            validated[source] = result.data;

        }


        req.validated = {

            ...req.validated,

            ...validated

        };


        next();

    };

}
