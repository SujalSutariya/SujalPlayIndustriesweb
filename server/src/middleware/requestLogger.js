
import { performance } from "node:perf_hooks";


export function requestLogger(req, res, next) {

    const startTime = performance.now();

    res.once("finish", () => {

        const duration = Math.round(
            performance.now() - startTime
        );


        const log = {

            timestamp: new Date().toISOString(),

            requestId: req.requestId,

            method: req.method,

            path: req.path,

            status: res.statusCode,

            durationMs: duration

        };


        if (res.statusCode >= 500) {

            console.error(
                "[API ERROR]",
                JSON.stringify(log)
            );

        } else if (res.statusCode >= 400) {

            console.warn(
                "[API WARNING]",
                JSON.stringify(log)
            );

        } else {

            console.log(
                "[API]",
                JSON.stringify(log)
            );

        }

    });

    next();

}
