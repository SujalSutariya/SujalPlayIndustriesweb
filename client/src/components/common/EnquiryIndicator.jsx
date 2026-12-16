import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import { ClipboardList } from "lucide-react";

import {
    getEnquiryCount,
    subscribeToEnquiry
} from "../../utils/enquiry";

import "./EnquiryIndicator.css";


export default function EnquiryIndicator() {

    const [count, setCount] =
        useState(getEnquiryCount);

    useEffect(() => {

        return subscribeToEnquiry((items) => {
            setCount(items.length);
        });

    }, []);

    return (

        <Link
            to="/enquiry"
            className="spi-enquiry-indicator"
            aria-label={`My enquiry, ${count} selected products`}
            title="My Enquiry"
        >

            <ClipboardList
                size={23}
                strokeWidth={1.8}
            />

            {count > 0 && (

                <span className="spi-enquiry-count">
                    {count > 99 ? "99+" : count}
                </span>

            )}

        </Link>
    );
}