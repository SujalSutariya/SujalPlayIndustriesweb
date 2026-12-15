
function PlayPattern({ variant = "curve" }) {
    return (
        <div
            className="spi-play-pattern"
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 300 300"
                fill="none"
                stroke="currentColor"
            >
                {variant === "curve" && (
                    <>
                        <path
                            d="M40 -20 C280 20 10 200 320 280"
                            strokeWidth="30"
                            strokeLinecap="round"
                        />

                        <path
                            d="M90 -20 C330 20 60 200 370 280"
                            strokeWidth="3"
                        />
                    </>
                )}

                {variant === "ring" && (
                    <>
                        <circle
                            cx="230"
                            cy="70"
                            r="115"
                            strokeWidth="16"
                        />

                        <circle
                            cx="230"
                            cy="70"
                            r="80"
                            strokeWidth="3"
                            strokeDasharray="12 10"
                        />

                        <circle
                            cx="230"
                            cy="70"
                            r="45"
                            strokeWidth="8"
                        />
                    </>
                )}

                {variant === "geometry" && (
                    <>
                        <path
                            d="M30 260 L160 20 L290 260 Z"
                            strokeWidth="8"
                        />

                        <path
                            d="M95 140 H225 M62 200 H258"
                            strokeWidth="4"
                        />

                        <path
                            d="M95 140 L258 200
                               M225 140 L62 200"
                            strokeWidth="3"
                        />
                    </>
                )}
            </svg>
        </div>
    );
}

export default PlayPattern;
