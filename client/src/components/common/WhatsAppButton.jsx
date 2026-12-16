import "./WhatsAppButton.css";

export default function WhatsAppButton() {

    // Enter your actual WhatsApp business number
    // Country code included, without + or spaces.

    const phoneNumber = "919879607352";

    const message =
        "Hello Sujal Play Industries! I would like to know more about your playground and outdoor fitness equipment.";

    const whatsappURL =
        `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    return (
        <a
            href={whatsappURL}
            target="_blank"
            rel="noopener noreferrer"
            className="spi-whatsapp"
            aria-label="Chat with Sujal Play Industries on WhatsApp"
        >

            <span className="spi-whatsapp-tooltip">
                Chat with us!
            </span>

            <span
                className="spi-whatsapp-pulse"
                aria-hidden="true"
            />

            <span className="spi-whatsapp-circle">

                <svg
                    viewBox="0 0 32 32"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path d="M16 3a13 13 0 0 0-11.3 19.4L3 29l6.8-1.8A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-4.1 1.1 1.1-4-.3-.4A10.7 10.7 0 1 1 16 26.7z"/>

                    <path d="M12 9.5c-.3-.7-.6-.7-1-.7h-.7c-.3 0-.8.2-1.1.6-.4.4-1.4 1.4-1.4 3.4s1.5 4 1.7 4.3c.2.3 2.9 4.6 7.2 6.2 3.6 1.3 4.3.7 5.1.6.8-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.9-.6l-3-1.4c-.4-.2-.7-.3-1 .2l-1.4 1.7c-.3.3-.5.4-1 .1-.4-.2-1.8-.7-3.5-2.2-1.3-1.1-2.2-2.5-2.4-3-.3-.4 0-.7.2-.9l.7-.8c.2-.3.3-.5.4-.8.2-.3.1-.6 0-.8L12 9.5z"/>
                </svg>

            </span>

        </a>
    );
}