
import React from "react";

const clients = [
  { name: "ONGC", category: "Energy & Infrastructure", type: "large" },
  { name: "GNFC", category: "Industrial Partner", type: "normal" },
  { name: "Aditya Birla", category: "Corporate Group", type: "large" },
  { name: "Torrent Power", category: "Energy & Power", type: "normal" },
  { name: "GRASIM", category: "Manufacturing", type: "normal" },
  { name: "Schools", category: "Education", type: "normal" },
  { name: "Municipal Corporations", category: "Government Projects", type: "large" },
  { name: "NGOs", category: "Community Projects", type: "normal" },
  { name: "Swaminarayan Temples", category: "Institutional Projects", type: "normal" },
];

function Trusted() {
  return (
    <>
      <section className="spi-trust">

        {/* Background decoration */}
        <div className="spi-trust-glow" />

        <div className="spi-trust-container">

          {/* Heading */}
          <div className="spi-trust-heading">

            <div className="spi-trust-eyebrow">
              <span />
              TRUSTED PARTNERSHIPS
              <span />
            </div>

            <h2>
              Trusted by Those
              <br />
              Who <em>Build Tomorrow.</em>
            </h2>

            <p>
              From leading industries to educational institutions
              and public spaces, we create partnerships built on
              quality, reliability and lasting impact.
            </p>

          </div>

          {/* Floating Client Cards */}
          <div className="spi-trust-wall">

            {clients.map((client, index) => (
              <div
                key={client.name}
                className={`spi-client-card card-${index + 1} ${
                  client.type === "large" ? "card-large" : ""
                }`}
                style={{
                  "--delay": `${index * 0.35}s`,
                }}
              >

                <div className="spi-card-top">
                  <span className="spi-card-dot" />
                  <span>SPI PARTNER</span>
                </div>

                <div className="spi-card-name">
                  {client.name}
                </div>

                <div className="spi-card-bottom">
                  <span>{client.category}</span>
                  <span className="spi-card-arrow">↗</span>
                </div>

              </div>
            ))}

            {/* Center decorative message */}
            <div className="spi-trust-center">
              <span>BUILT ON TRUST</span>
              <div className="spi-center-line" />
              <strong>Stronger<br />Together.</strong>
            </div>

          </div>

          {/* Bottom statement */}
          <div className="spi-trust-bottom">
            <div className="spi-bottom-line" />
            <p>
              GOOD PARTNERSHIPS CREATE
              <span> GREAT POSSIBILITIES.</span>
            </p>
            <div className="spi-bottom-line" />
          </div>

        </div>
      </section>

      <style>{`

        .spi-trust {
          position: relative;
          overflow: hidden;
          padding: 110px 24px 95px;
          background: #f8f8f7;
          color: #171717;
          isolation: isolate;
        }

        .spi-trust-glow {
          position: absolute;
          z-index: -1;
          width: 550px;
          height: 550px;
          top: 25%;
          left: 50%;
          transform: translateX(-50%);
          border-radius: 50%;
          background: rgba(200, 16, 32, 0.045);
          filter: blur(100px);
          pointer-events: none;
        }

        .spi-trust-container {
          max-width: 1250px;
          margin: auto;
        }

        /* Heading */

        .spi-trust-heading {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 75px;
        }

        .spi-trust-eyebrow {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: #c81020;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 4px;
        }

        .spi-trust-eyebrow span {
          width: 25px;
          height: 1px;
          background: #c81020;
        }

        .spi-trust-heading h2 {
          margin-top: 24px;
          font-size: clamp(38px, 5vw, 62px);
          font-weight: 650;
          line-height: 1.12;
          letter-spacing: -2.5px;
        }

        .spi-trust-heading h2 em {
          color: #c81020;
          font-style: normal;
        }

        .spi-trust-heading p {
          max-width: 590px;
          margin: 22px auto 0;
          color: #777;
          font-size: 15px;
          line-height: 1.9;
        }

        /* Floating Wall */

        .spi-trust-wall {
          position: relative;
          min-height: 510px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-template-rows: repeat(3, 130px);
          align-items: center;
          gap: 24px;
        }

        .spi-client-card {
          position: relative;
          z-index: 2;
          min-height: 118px;
          padding: 19px 22px;
          border: 1px solid rgba(0,0,0,0.07);
          border-radius: 17px;
          background: rgba(255,255,255,0.92);
          box-shadow: 0 10px 35px rgba(0,0,0,0.045);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          animation: spiFloat 5s ease-in-out infinite;
          animation-delay: var(--delay);
          transition: transform 300ms ease,
                      box-shadow 300ms ease,
                      border-color 300ms ease;
        }

        .spi-client-card:hover {
          z-index: 5;
          transform: translateY(-9px) scale(1.035);
          border-color: rgba(200,16,32,0.3);
          box-shadow: 0 20px 45px rgba(0,0,0,0.09);
          animation-play-state: paused;
        }

        .spi-card-top,
        .spi-card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .spi-card-top {
          color: #aaa;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .spi-card-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c81020;
        }

        .spi-card-name {
          color: #242424;
          font-size: 21px;
          font-weight: 650;
          letter-spacing: -0.7px;
        }

        .spi-card-bottom {
          color: #999;
          font-size: 10px;
          font-weight: 500;
        }

        .spi-card-arrow {
          color: #c81020;
          font-size: 16px;
          opacity: 0;
          transition: opacity 250ms ease;
        }

        .spi-client-card:hover .spi-card-arrow {
          opacity: 1;
        }

        .card-large {
          min-height: 138px;
          padding: 23px;
        }

        .card-large .spi-card-name {
          font-size: 25px;
        }

        /* Card positions */

        .card-1 { grid-column: 1; grid-row: 1; }
        .card-2 { grid-column: 2; grid-row: 1; transform: translateY(30px); }
        .card-3 { grid-column: 3; grid-row: 1; }
        .card-4 { grid-column: 4; grid-row: 1; transform: translateY(25px); }

        .card-5 { grid-column: 1; grid-row: 3; transform: translateY(-15px); }
        .card-6 { grid-column: 2; grid-row: 3; }
        .card-7 { grid-column: 3; grid-row: 3; transform: translateY(-15px); }
        .card-8 { grid-column: 4; grid-row: 3; }

        .card-9 {
          grid-column: 2 / 4;
          grid-row: 2;
          align-self: center;
        }

        /* Center message */

        .spi-trust-center {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 1;
          transform: translate(-50%, -50%);
          text-align: center;
          pointer-events: none;
        }

        .spi-trust-center > span {
          color: #c81020;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .spi-center-line {
          width: 35px;
          height: 2px;
          margin: 12px auto;
          background: #c81020;
        }

        .spi-trust-center strong {
          color: #252525;
          font-size: 32px;
          line-height: 1.05;
          letter-spacing: -1.5px;
        }

        /* Bottom */

        .spi-trust-bottom {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 22px;
          margin-top: 65px;
        }

        .spi-bottom-line {
          width: 100px;
          height: 1px;
          background: #dedbd9;
        }

        .spi-trust-bottom p {
          flex-shrink: 0;
          color: #777;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .spi-trust-bottom p span {
          color: #c81020;
        }

        /* Animation */

        @keyframes spiFloat {
          0%, 100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -9px;
          }
        }

        /* Tablet */

        @media (max-width: 950px) {
          .spi-trust-wall {
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(4, 125px);
            gap: 17px;
          }

          .card-1 { grid-column: 1; grid-row: 1; }
          .card-2 { grid-column: 2; grid-row: 1; }
          .card-3 { grid-column: 3; grid-row: 1; }
          .card-4 { grid-column: 1; grid-row: 2; }
          .card-5 { grid-column: 3; grid-row: 2; }
          .card-6 { grid-column: 1; grid-row: 4; }
          .card-7 { grid-column: 2; grid-row: 4; }
          .card-8 { grid-column: 3; grid-row: 4; }
          .card-9 { grid-column: 1 / 4; grid-row: 3; }

          .spi-trust-center {
            display: none;
          }
        }

        /* Mobile */

        @media (max-width: 600px) {
          .spi-trust {
            padding: 75px 18px;
          }

          .spi-trust-heading {
            margin-bottom: 40px;
          }

          .spi-trust-heading h2 {
            font-size: 39px;
            letter-spacing: -1.8px;
          }

          .spi-trust-heading p {
            font-size: 13px;
          }

          .spi-trust-eyebrow {
            font-size: 9px;
            letter-spacing: 2.5px;
          }

          .spi-trust-wall {
            min-height: auto;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-rows: auto;
            gap: 13px;
          }

          .spi-client-card,
          .card-large {
            grid-column: auto !important;
            grid-row: auto !important;
            min-width: 0;
            min-height: 105px;
            padding: 15px;
            transform: none !important;
          }

          .spi-card-name,
          .card-large .spi-card-name {
            font-size: 17px;
            overflow-wrap: anywhere;
          }

          .spi-card-bottom {
            font-size: 9px;
            gap: 5px;
          }

          .spi-card-top {
            font-size: 8px;
          }

          .spi-trust-bottom {
            gap: 10px;
            margin-top: 40px;
          }

          .spi-trust-bottom p {
            font-size: 8px;
            letter-spacing: 0.5px;
            text-align: center;
          }

          .spi-bottom-line {
            width: 25px;
          }
        }

        /* Accessibility */

        @media (prefers-reduced-motion: reduce) {
          .spi-client-card {
            animation: none !important;
            transition: none !important;
          }
        }

      `}</style>
    </>
  );
}

export default Trusted;
