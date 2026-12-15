
function SectionDivider({
    from = "#FFFFFF",
    to = "#F4F3EE",
    reverse = false
}) {
    return (
        <div
            className="spi-section-divider"
            style={{ backgroundColor: to }}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 1440 100"
                preserveAspectRatio="none"
                style={{
                    transform: reverse
                        ? "scaleX(-1)"
                        : "none"
                }}
            >
                <path
                    d="
                        M0 0
                        H1440
                        V25
                        C1100 110 850 5 540 48
                        C300 83 150 65 0 88
                        Z
                    "
                    fill={from}
                />
            </svg>
        </div>
    );
}

export default SectionDivider;
