const structure = [
  "M23 193H339 M109 193V89H189V193 M109 134H189 M98 89L149 49L200 89Z M109 89L149 49L189 89",
  "M109 129H80L42 193H72L109 129M80 129L42 193 M72 144H100M63 159H91M54 174H82 M124 93V129 M137 93V129 M150 93V129 M163 93V129 M176 93V129",
  "M189 122C242 122 233 180 283 180H310V193H283C225 193 238 134 189 134Z M197 122V97Q207 83 217 97V129",
  "M112 88L80 52M189 89L224 54M190 193L223 226M110 193L78 226",
  "M197 89H274L316 193M249 193L274 89M220 89V149H246V89 M217 149H249V154H217Z",
  "M257 41L269 53L294 26 M25 193H10M337 193H347M32 82L44 70L56 82M25 72L44 54L62 72",
];
export default function Workshop({ index }) {
  const step = Math.min(5, index);
  return (
    <svg
      viewBox="0 0 360 270"
      className="blue44"
      fill="none"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g stroke="#ffffff42" strokeDasharray="3 5" strokeWidth=".8">
        <path d="M23 89H339M23 134H339M109 20V236M189 20V236M42 30V229M310 35V229" />
      </g>
      <g stroke="#fff8" strokeWidth=".8">
        <path d="M42 219H310M38 223L46 215M306 223L314 215M24 89V193M20 93L28 85M20 197L28 189" />
      </g>
      {structure.map((d, i) =>
        i === 3 ? null : (
          <path
            key={i}
            d={d}
            pathLength="1"
            className={i === step ? "draftLine" : ""}
            stroke={
              i > step
                ? "#ffffff26"
                : i === step || step === 5
                  ? "#ff445d"
                  : "#f9f6ed"
            }
            strokeDasharray={i > step ? ".009 .008" : undefined}
          />
        ),
      )}
      {step === 3 && (
        <g stroke="#ff4054">
          {[
            [109, 89],
            [189, 89],
            [109, 134],
            [189, 134],
            [109, 193],
            [189, 193],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="8"
              pathLength="1"
              className="draftLine"
            />
          ))}
          <path
            d="M245 54L254 63L276 39"
            pathLength="1"
            className="draftLine"
          />
        </g>
      )}
    </svg>
  );
}
