
import { Link } from "react-router-dom";

import {
    MapPin,
    Navigation,
    ArrowUpRight,
    Building2
} from "lucide-react";

import { companyLocation } from "../../config/company";

import "./CompanyLocation.css";


export default function CompanyLocation({
    showContactButton = true
}) {
    return (

        <section className="spi-location-section">

            <div className="spi-location-wrap">

                <div className="spi-location-heading">

                    <div>
                        <p className="spi-location-kicker">
                            OUR LOCATION
                        </p>

                        <h2>
                            Visit Our <em>Facility.</em>
                        </h2>
                    </div>

                    <p>
                        Discover where our ideas take shape
                        and quality equipment comes to life.
                    </p>

                </div>

                <div className="spi-location-grid">

                    <div className="spi-location-info">

                        <div className="spi-location-decoration">
                            <Building2 strokeWidth={0.5} />
                        </div>

                        <div className="spi-location-icon">
                            <MapPin size={28} />
                        </div>

                        <p className="spi-location-label">
                            MANUFACTURING FACILITY & OFFICE
                        </p>

                        <h3>
                            Sujal Play Industries
                        </h3>

                        <p className="spi-location-address">
                            {companyLocation.address}
                        </p>

                        <div className="spi-location-actions">

                            <a
                                href={companyLocation.directionsURL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="spi-location-primary"
                            >
                                Get Directions
                                <Navigation size={19} />
                            </a>

                            {showContactButton && (

                                <Link
                                    to="/contact"
                                    className="spi-location-secondary"
                                >
                                    Contact Our Team
                                    <ArrowUpRight size={19} />
                                </Link>

                            )}

                        </div>

                    </div>

                    <div className="spi-location-map">

                        <div className="spi-location-map">
                            <iframe
                                title="Sujal Play Industries Location"
                                src={companyLocation.googleMapsEmbedURL}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>

                    </div>

                </div>

                <div className="spi-location-footer">

                    <span>
                        <MapPin size={15} />
                        Bharuch, Gujarat, India
                    </span>

                    <a
                        href={companyLocation.googleMapsURL}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View on Google Maps
                        <ArrowUpRight size={17} />
                    </a>

                </div>

            </div>

        </section>

    );
}
