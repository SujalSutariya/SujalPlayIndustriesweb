import {
    useState,
    useId,
    useRef,
    useEffect
} from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    MapPin,
    Building2,
    X
} from "lucide-react";

import {
    motion,
    useReducedMotion,
    useInView
} from "framer-motion";

import {
    indiaPresence,
    getInstallationLocations,
    getPresenceStatistics
} from "../../data/indiaPresence";

import "./IndiaPresence.css";



function AnimatedCounter({
    value,
    suffix = "",
    start,
    delay = 0
}) {

    const reduced = useReducedMotion();

    const [count, setCount] = useState(0);

    useEffect(() => {

        if (!start || reduced) return;

        let frameId;
        let timerId;

        const duration = 1800;

        timerId = window.setTimeout(() => {

            const startTime = performance.now();

            const animate = (now) => {

                const progress = Math.min(
                    (now - startTime) / duration,
                    1
                );

                const eased =
                    1 - Math.pow(1 - progress, 3);

                setCount(
                    Math.round(value * eased)
                );

                if (progress < 1) {

                    frameId =
                        requestAnimationFrame(animate);

                }

            };

            frameId =
                requestAnimationFrame(animate);

        }, delay * 1000);

        return () => {

            clearTimeout(timerId);

            cancelAnimationFrame(frameId);

        };

    }, [value, start, delay, reduced]);

    return (

        <span>
            {reduced ? value : count}{suffix}
        </span>

    );

}


function NetworkRoutes({
    headquarters,
    locations,
    started
}) {

    const reduced = useReducedMotion();

    const gradientId = useId();
    const glowId = useId();

    if (!headquarters?.published) return null;

    return (

        <svg
            className="sip-network"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
        >

            <defs>

                <linearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                >

                    <stop
                        offset="0%"
                        stopColor="#ff555d"
                        stopOpacity=".4"
                    />

                    <stop
                        offset="100%"
                        stopColor="#ff8589"
                    />

                </linearGradient>

                <filter
                    id={glowId}
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                >

                    <feGaussianBlur
                        stdDeviation="3"
                        result="blur"
                    />

                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>

                </filter>

            </defs>

            {locations.map((location, index) => {

                const x1 = headquarters.x * 10;
                const y1 = headquarters.y * 10;

                const x2 = location.x * 10;
                const y2 = location.y * 10;

                const dx = x2 - x1;
                const dy = y2 - y1;

                const distance =
                    Math.hypot(dx, dy);

                if (distance < 1) return null;

                const curve =
                    Math.min(distance * .24, 130);

                const cx =
                    (x1 + x2) / 2 -
                    (dy / distance) * curve;

                const cy =
                    (y1 + y2) / 2 +
                    (dx / distance) * curve;

                const route = `
                    M ${x1} ${y1}
                    Q ${cx} ${cy} ${x2} ${y2}
                `;

                const delay =
                    1.5 + Math.min(index * .24, 2.4);

                return (

                    <g key={location.id}>

                        {/* SOFT CONNECTION LINE */}

                        <motion.path
                            d={route}
                            fill="none"
                            stroke="#ff555d"
                            strokeWidth="5"
                            opacity=".10"
                            initial={{
                                pathLength: reduced ? 1 : 0
                            }}
                            animate={{
                                pathLength:
                                    started || reduced ? 1 : 0
                            }}
                            transition={{
                                duration: reduced ? 0 : 1.2,
                                delay: reduced ? 0 : delay
                            }}
                        />

                        {/* MAIN ANIMATED ROUTE */}

                        <motion.path
                            d={route}
                            fill="none"
                            stroke={`url(#${gradientId})`}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            filter={`url(#${glowId})`}
                            initial={{
                                pathLength: reduced ? 1 : 0
                            }}
                            animate={{
                                pathLength:
                                    started || reduced ? 1 : 0
                            }}
                            transition={{
                                duration: reduced ? 0 : 1.2,
                                delay: reduced ? 0 : delay,
                                ease: "easeInOut"
                            }}
                        />

                        {/* TRAVELLING LIGHT PARTICLE */}

                        {started && !reduced && (

                            <circle
                                r="4"
                                fill="#ffffff"
                                opacity="0"
                                filter={`url(#${glowId})`}
                            >

                                <animateMotion
                                    path={route}
                                    dur="1.2s"
                                    begin={`${delay}s`}
                                    fill="freeze"
                                />

                                <animate
                                    attributeName="opacity"
                                    values="0;1;1;0"
                                    keyTimes="0;.1;.85;1"
                                    dur="1.2s"
                                    begin={`${delay}s`}
                                    fill="freeze"
                                />

                            </circle>

                        )}

                    </g>

                );

            })}

        </svg>

    );

}

/* =========================================
   INTERACTIVE LOCATION MARKER
========================================= */


function LocationMarker({
    location,
    active,
    onSelect,
    detailsId,
    started,
    index = 0
}) {

    const isHQ =
        location.type === "headquarters";

    const reduced = useReducedMotion();

    const revealDelay = isHQ
        ? 0.85
        : 2.7 + Math.min(index * 0.24, 2.4);

    return (

        <motion.button
            type="button"
            className={`
                sip-marker
                ${isHQ ? "is-headquarters" : ""}
                ${active ? "is-active" : ""}
            `}
            style={{
                left: `${location.x}%`,
                top: `${location.y}%`,
                x: "-50%",
                y: "-50%"
            }}
            initial={{
                opacity: reduced ? 1 : 0,
                scale: reduced ? 1 : 0
            }}
            animate={{
                opacity: started || reduced ? 1 : 0,
                scale: started || reduced ? 1 : 0
            }}
            transition={{
                duration: reduced ? 0 : 0.55,
                delay: reduced ? 0 : revealDelay,
                ease: [0.22, 1, 0.36, 1]
            }}
            aria-label={`${location.city}, ${location.state}`}
            aria-expanded={active}
            aria-controls={active ? detailsId : undefined}
            onClick={() => onSelect(location)}
        >

            <span className="sip-marker-pulse" />

            <span className="sip-marker-pulse second" />

            <span className="sip-marker-core">

                {isHQ && (
                    <MapPin
                        size={14}
                        strokeWidth={2.5}
                    />
                )}

            </span>

            <span
                className="sip-marker-tooltip"
                aria-hidden="true"
            >

                {location.city}

                <small>
                    {location.state}
                </small>

            </span>

        </motion.button>

    );

}


/* =========================================
   LOCATION INFORMATION PANEL
========================================= */

function LocationDetails({
    location,
    onClose,
    detailsId
}) {

    const isHQ =
        location.type === "headquarters";

    return (

        <div
            id={detailsId}
            className="sip-location-details"
        >

            <button
                type="button"
                className="sip-details-close"
                aria-label="Close location details"
                onClick={onClose}
            >
                <X size={18} />
            </button>

            <div className="sip-details-icon">

                {isHQ
                    ? <Building2 size={23} />
                    : <MapPin size={23} />}

            </div>

            <span className="sip-details-kicker">

                {isHQ
                    ? "MANUFACTURING FACILITY"
                    : "PROJECT LOCATION"}

            </span>

            <h3>
                {location.city}
            </h3>

            <p className="sip-details-state">
                {location.state}, India
            </p>

            {location.description && (

                <p className="sip-details-description">
                    {location.description}
                </p>

            )}

            <Link
                to={
                    isHQ
                        ? "/about"
                        : location.projectSlug
                            ? `/projects/${location.projectSlug}`
                            : "/projects"
                }
                className="sip-details-link"
            >

                {isHQ
                    ? "Explore Our Facility"
                    : "Explore Projects"}

                <ArrowUpRight size={15} />

            </Link>

        </div>

    );

}


/* =========================================
   MAIN INDIA PRESENCE SECTION
========================================= */

export default function IndiaPresence() {

    const reduced = useReducedMotion();

    const sectionRef = useRef(null);

    const detailsId = useId();

    const inView = useInView(sectionRef, {
        once: true,
        amount: 0.25
    });

    const started = Boolean(inView || reduced);

    const installations =
        getInstallationLocations();

    const statistics =
        getPresenceStatistics();

    const headquarters =
        indiaPresence.headquarters;
    const locations = [

        ...(headquarters?.published
            ? [headquarters]
            : []),

        ...installations

    ];

    const [activeLocation, setActiveLocation] =
        useState(null);

    const [mapFailed, setMapFailed] =
        useState(false);


    const selectLocation = (location) => {

        setActiveLocation((current) =>
            current?.id === location.id
                ? null
                : location
        );

    };


    const stats = [

        {
            value: "2005",
            label: "Manufacturing Since"
        },

        {
            value: 20,
            suffix: "+",
            animated: true,
            label: "Years of Experience"
        },

        ...(statistics.states > 0
            ? [{
                value: statistics.states,
                animated: true,
                label: "Installation States"
            }]
            : []),

        ...(statistics.cities > 0
            ? [{
                value: statistics.cities,
                animated: true,
                label: "Installation Cities"
            }]
            : []),

        {
            value: "Pan India",
            label: "Market Focus"
        }

    ];


    return (

        <section
            ref={sectionRef}
            className="sip-presence"
            id="india-presence"
        >

            <div className="sip-decoration" />

            <div className="sip-wrap">

                <div className="sip-main-grid">


                    {/* LEFT CONTENT */}

                    <motion.div
                        className="sip-content"
                        initial={
                            reduced
                                ? false
                                : {
                                    opacity: 0,
                                    y: 25
                                }
                        }
                        whileInView={{
                            opacity: 1,
                            y: 0
                        }}
                        viewport={{
                            once: true,
                            amount: .2
                        }}
                        transition={{
                            duration: reduced ? 0 : .7
                        }}
                    >

                        <div className="sip-kicker">

                            <span />

                            OUR PRESENCE ACROSS INDIA

                        </div>

                        <h2>

                            Based in Bharuch.

                            <em>
                                Working across India.
                            </em>

                        </h2>

                        <p className="sip-description">

                            From playgrounds and outdoor
                            fitness spaces to recreational
                            environments, we bring our
                            manufacturing expertise to
                            communities across India.

                        </p>

                        <div className="sip-statistics">

                            {stats.map((item) => (

                                <div
                                    className="sip-stat"
                                    key={item.label}
                                >

                                    <strong>

                                        {item.animated ? (

                                            <AnimatedCounter
                                                value={item.value}
                                                suffix={item.suffix || ""}
                                                start={started}
                                                delay={1.2}
                                            />

                                        ) : (

                                            item.value

                                        )}

                                    </strong>
                                    <span>
                                        {item.label}
                                    </span>

                                </div>

                            ))}

                        </div>

                        <div className="sip-actions">

                            <Link
                                to="/projects"
                                className="sip-primary"
                            >

                                Explore Our Projects

                                <ArrowUpRight size={19} />

                            </Link>

                            <Link
                                to="/contact"
                                className="sip-secondary"
                            >

                                Discuss Your Project

                                <ArrowRight size={17} />

                            </Link>

                        </div>

                    </motion.div>


                    {/* RIGHT INDIA MAP */}

                    <motion.div
                        className="sip-map-area"
                        initial={
                            reduced
                                ? false
                                : {
                                    opacity: 0,
                                    scale: .96
                                }
                        }
                        whileInView={{
                            opacity: 1,
                            scale: 1
                        }}
                        viewport={{
                            once: true,
                            amount: .15
                        }}
                        transition={{
                            duration: reduced ? 0 : .8
                        }}
                    >

                        <div className="sip-map-top">

                            <span>
                                SPI / INDIA PRESENCE
                            </span>

                            <span>
                                <i />
                                MANUFACTURING & INSTALLATIONS
                            </span>

                        </div>


                        {!mapFailed ? (

                            <div className="sip-map-stage">


                                <div className="sip-map-image">

                                    {/* GEOGRAPHIC MAP REVEAL */}

                                    <motion.img
                                        src={indiaPresence.map}
                                        alt="India map showing Sujal Play Industries locations"
                                        loading="lazy"
                                        initial={
                                            reduced
                                                ? false
                                                : {
                                                    opacity: 0,
                                                    clipPath: "inset(0 0 100% 0)"
                                                }
                                        }
                                        animate={
                                            started
                                                ? {
                                                    opacity: .75,
                                                    clipPath: "inset(0 0 0% 0)"
                                                }
                                                : {
                                                    opacity: 0,
                                                    clipPath: "inset(0 0 100% 0)"
                                                }
                                        }
                                        transition={{
                                            duration: reduced ? 0 : 1.4,
                                            ease: [.22, 1, .36, 1]
                                        }}
                                        onError={() =>
                                            setMapFailed(true)
                                        }
                                    />


                                    {/* MAP SCANNING EFFECT */}

                                    {started && !reduced && (

                                        <div
                                            className="sip-map-scan"
                                            aria-hidden="true"
                                        />

                                    )}


                                    {/* ANIMATED CONNECTION NETWORK */}

                                    <NetworkRoutes
                                        headquarters={headquarters}
                                        locations={installations}
                                        started={started}
                                    />


                                    {/* HEADQUARTERS AND INSTALLATION PINS */}

                                    {locations.map((location) => (

                                        <LocationMarker
                                            key={location.id}
                                            location={location}
                                            active={
                                                activeLocation?.id === location.id
                                            }
                                            onSelect={selectLocation}

                                            started={started}
                                            index={
                                                Math.max(
                                                    0,
                                                    installations.findIndex(
                                                        (item) => item.id === location.id
                                                    )
                                                )
                                            }
                                        />

                                    ))}


                                    {/* PERMANENT HEADQUARTERS LABEL */}

                                    {headquarters?.published && (

                                        <motion.div
                                            className="sip-hq-label"
                                            style={{
                                                left: `${headquarters.x}%`,
                                                top: `${headquarters.y}%`
                                            }}
                                            initial={{
                                                opacity: reduced ? 1 : 0
                                            }}
                                            animate={{
                                                opacity: started ? 1 : 0
                                            }}
                                            transition={{
                                                delay: reduced ? 0 : 1.35,
                                                duration: reduced ? 0 : .6
                                            }}
                                        >

                                            <strong>BHARUCH</strong>

                                            <span>
                                                Manufacturing Base
                                            </span>

                                        </motion.div>

                                    )}

                                </div>


                            </div>

                        ) : (

                            <div className="sip-map-empty">

                                <MapPin size={55} />

                                <h3>
                                    Bharuch, Gujarat
                                </h3>

                                <p>
                                    Our manufacturing base
                                    in India.
                                </p>

                            </div>

                        )}


                        {/* ACTIVE LOCATION */}

                        {activeLocation && (

                            <LocationDetails
                                location={activeLocation}
                                detailsId={detailsId}
                                onClose={() =>
                                    setActiveLocation(null)
                                }
                            />

                        )}


                        {/* MAP LEGEND */}

                        <div className="sip-legend">

                            <div>

                                <span className="sip-legend-hq">
                                    <MapPin size={12} />
                                </span>

                                Manufacturing Facility

                            </div>

                            <div>

                                <span className="sip-legend-dot" />

                                Installation Locations

                            </div>

                        </div>

                    </motion.div>

                </div>


                {/* SECTION FOOTER */}

                <div className="sip-bottom">

                    <span>
                        ROOTED IN GUJARAT.
                        BUILT FOR INDIA.
                    </span>

                    <span>
                        DESIGNED FOR BETTER LIVING
                    </span>

                </div>

            </div>

        </section>

    );

}
