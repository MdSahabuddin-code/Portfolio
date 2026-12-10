import React from "react";

function HorizontalStripes(colors) {
  const height = 18 / colors.length;
  return colors.map((fill, index) => (
    <rect
      key={`${fill}-${index}`}
      x="0"
      y={index * height}
      width="24"
      height={height + 0.25}
      fill={fill}
    />
  ));
}

function VerticalStripes(colors) {
  const width = 24 / colors.length;
  return colors.map((fill, index) => (
    <rect
      key={`${fill}-${index}`}
      x={index * width}
      y="0"
      width={width + 0.25}
      height="18"
      fill={fill}
    />
  ));
}

function renderFlagArtwork(code) {
  switch (code) {
    case "IN":
      return (
        <>
          <rect x="0" y="0" width="24" height="6.1" fill="#FF9933" />
          <rect x="0" y="6" width="24" height="6" fill="#FFFFFF" />
          <rect x="0" y="12" width="24" height="6" fill="#138808" />
          <circle
            cx="12"
            cy="9"
            r="2.2"
            fill="none"
            stroke="#000080"
            strokeWidth="0.7"
          />
          <circle cx="12" cy="9" r="0.65" fill="#000080" />
        </>
      );
    case "US":
      return (
        <>
          {HorizontalStripes([
            "#B22234",
            "#FFFFFF",
            "#B22234",
            "#FFFFFF",
            "#B22234",
            "#FFFFFF",
            "#B22234",
          ])}
          <rect x="0" y="0" width="11" height="9.6" fill="#3C3B6E" />
          <circle cx="2.5" cy="2.3" r="0.55" fill="#FFFFFF" />
          <circle cx="5.5" cy="2.3" r="0.55" fill="#FFFFFF" />
          <circle cx="8.5" cy="2.3" r="0.55" fill="#FFFFFF" />
          <circle cx="4" cy="4.8" r="0.55" fill="#FFFFFF" />
          <circle cx="7" cy="4.8" r="0.55" fill="#FFFFFF" />
          <circle cx="2.5" cy="7.3" r="0.55" fill="#FFFFFF" />
          <circle cx="5.5" cy="7.3" r="0.55" fill="#FFFFFF" />
          <circle cx="8.5" cy="7.3" r="0.55" fill="#FFFFFF" />
        </>
      );
    case "GB":
      return (
        <>
          <rect width="24" height="18" fill="#012169" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.5" />
          <rect x="9.5" y="0" width="5" height="18" fill="#FFFFFF" />
          <rect x="0" y="6.5" width="24" height="5" fill="#FFFFFF" />
          <rect x="10.5" y="0" width="3" height="18" fill="#C8102E" />
          <rect x="0" y="7.5" width="24" height="3" fill="#C8102E" />
        </>
      );
    case "AE":
      return (
        <>
          <rect x="6.5" y="0" width="17.5" height="6.1" fill="#00732F" />
          <rect x="6.5" y="6" width="17.5" height="6.1" fill="#FFFFFF" />
          <rect x="6.5" y="12" width="17.5" height="6" fill="#111111" />
          <rect x="0" y="0" width="6.8" height="18" fill="#FF0000" />
        </>
      );
    case "SG":
      return (
        <>
          <rect x="0" y="0" width="24" height="9.2" fill="#EF3340" />
          <rect x="0" y="9" width="24" height="9" fill="#FFFFFF" />
          <circle cx="6.1" cy="4.6" r="2.7" fill="#FFFFFF" />
          <circle cx="7.2" cy="4.6" r="2.3" fill="#EF3340" />
          <circle cx="9" cy="3.7" r="0.55" fill="#FFFFFF" />
          <circle cx="9.8" cy="5.1" r="0.55" fill="#FFFFFF" />
          <circle cx="8.2" cy="5.7" r="0.55" fill="#FFFFFF" />
        </>
      );
    case "AU":
    case "NZ": {
      const starColor = code === "NZ" ? "#CC142B" : "#FFFFFF";
      return (
        <>
          <rect width="24" height="18" fill="#00008B" />
          <rect width="12" height="9" fill="#012169" />
          <path d="M0 0L12 9M12 0L0 9" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0 0L12 9M12 0L0 9" stroke="#C8102E" strokeWidth="0.85" />
          <rect x="4.8" y="0" width="2.4" height="9" fill="#FFFFFF" />
          <rect x="0" y="3.3" width="12" height="2.4" fill="#FFFFFF" />
          <rect x="5.3" y="0" width="1.4" height="9" fill="#C8102E" />
          <rect x="0" y="3.8" width="12" height="1.4" fill="#C8102E" />
          {code === "AU" && <circle cx="6" cy="13.5" r="1.4" fill="#FFFFFF" />}
          <circle cx="18.2" cy="4.2" r="0.95" fill={starColor} />
          <circle cx="20.8" cy="7.5" r="0.95" fill={starColor} />
          <circle cx="15.8" cy="8.2" r="0.95" fill={starColor} />
          <circle cx="18.4" cy="13.5" r="1.1" fill={starColor} />
        </>
      );
    }
    case "DE":
      return HorizontalStripes(["#111111", "#DD0000", "#FFCE00"]);
    case "FR":
      return VerticalStripes(["#0055A4", "#FFFFFF", "#EF4135"]);
    case "IT":
      return VerticalStripes(["#009246", "#FFFFFF", "#CE2B37"]);
    case "IE":
      return VerticalStripes(["#169B62", "#FFFFFF", "#FF883E"]);
    case "NG":
      return VerticalStripes(["#008751", "#FFFFFF", "#008751"]);
    case "JP":
      return (
        <>
          <rect width="24" height="18" fill="#FFFFFF" />
          <circle cx="12" cy="9" r="4.8" fill="#BC002D" />
        </>
      );
    case "CN":
      return (
        <>
          <rect width="24" height="18" fill="#DE2910" />
          <polygon
            points="5,2.5 5.8,4.9 8.2,4.9 6.3,6.4 7,8.8 5,7.3 3,8.8 3.7,6.4 1.8,4.9 4.2,4.9"
            fill="#FFDE00"
          />
          <circle cx="10.2" cy="2.6" r="0.7" fill="#FFDE00" />
          <circle cx="11.5" cy="4.5" r="0.7" fill="#FFDE00" />
          <circle cx="11.3" cy="6.8" r="0.7" fill="#FFDE00" />
          <circle cx="9.8" cy="8.4" r="0.7" fill="#FFDE00" />
        </>
      );
    case "KR":
      return (
        <>
          <rect width="24" height="18" fill="#FFFFFF" />
          <path d="M8.5,9 A3.5,3.5 0 0,1 15.5,9 A1.75,1.75 0 0,1 12,9 A1.75,1.75 0 0,0 8.5,9 Z" fill="#CD2E3A" />
          <path d="M15.5,9 A3.5,3.5 0 0,1 8.5,9 A1.75,1.75 0 0,1 12,9 A1.75,1.75 0 0,0 15.5,9 Z" fill="#0047A0" />
          <rect x="4" y="3.2" width="3" height="1" transform="rotate(-35 5.5 3.7)" fill="#111111" />
          <rect x="17" y="3.2" width="3" height="1" transform="rotate(35 18.5 3.7)" fill="#111111" />
          <rect x="4" y="13.8" width="3" height="1" transform="rotate(35 5.5 14.3)" fill="#111111" />
          <rect x="17" y="13.8" width="3" height="1" transform="rotate(-35 18.5 14.3)" fill="#111111" />
        </>
      );
    case "SA":
      return (
        <>
          <rect width="24" height="18" fill="#006C35" />
          <rect x="5" y="6" width="14" height="2" rx="1" fill="#FFFFFF" />
          <rect x="6" y="11" width="12" height="1.3" rx="0.6" fill="#FFFFFF" />
        </>
      );
    case "QA":
      return (
        <>
          <rect width="24" height="18" fill="#8D1B3D" />
          <polygon
            points="0,0 7.2,0 9.4,1.5 7.2,3 9.4,4.5 7.2,6 9.4,7.5 7.2,9 9.4,10.5 7.2,12 9.4,13.5 7.2,15 9.4,16.5 7.2,18 0,18"
            fill="#FFFFFF"
          />
        </>
      );
    case "BH":
      return (
        <>
          <rect width="24" height="18" fill="#CE1126" />
          <polygon
            points="0,0 6.5,0 9.2,1.8 6.5,3.6 9.2,5.4 6.5,7.2 9.2,9 6.5,10.8 9.2,12.6 6.5,14.4 9.2,16.2 6.5,18 0,18"
            fill="#FFFFFF"
          />
        </>
      );
    case "KW":
      return (
        <>
          <rect x="0" y="0" width="24" height="6.1" fill="#007A3D" />
          <rect x="0" y="6" width="24" height="6.1" fill="#FFFFFF" />
          <rect x="0" y="12" width="24" height="6" fill="#CE1126" />
          <polygon points="0,0 6.5,6 6.5,12 0,18" fill="#111111" />
        </>
      );
    case "OM":
      return (
        <>
          <rect x="6.5" y="0" width="17.5" height="6.1" fill="#FFFFFF" />
          <rect x="6.5" y="6" width="17.5" height="6.1" fill="#DB161B" />
          <rect x="6.5" y="12" width="17.5" height="6" fill="#008000" />
          <rect x="0" y="0" width="7" height="18" fill="#DB161B" />
          <circle cx="3.5" cy="3.8" r="1.4" fill="#FFFFFF" />
        </>
      );
    case "BD":
      return (
        <>
          <rect width="24" height="18" fill="#006A4E" />
          <circle cx="10.8" cy="9" r="5" fill="#F42A41" />
        </>
      );
    case "NP":
      return (
        <>
          <rect width="24" height="18" fill="#0F172A" />
          <polygon points="4,1.5 19,8.5 9.5,8.5 20,16.5 4,16.5" fill="#DC143C" stroke="#003893" strokeWidth="1.2" />
          <circle cx="8.2" cy="6.2" r="1.1" fill="#FFFFFF" />
          <circle cx="8.8" cy="12.8" r="1.4" fill="#FFFFFF" />
        </>
      );
    case "LK":
      return (
        <>
          <rect width="24" height="18" fill="#FFBE29" />
          <rect x="1.5" y="1.5" width="3" height="15" fill="#00534E" />
          <rect x="4.5" y="1.5" width="3" height="15" fill="#EB7400" />
          <rect x="8.8" y="1.5" width="13.7" height="15" fill="#8D153A" />
          <circle cx="15.6" cy="9" r="3" fill="#FFBE29" />
        </>
      );
    case "PK":
      return (
        <>
          <rect x="0" y="0" width="6.5" height="18" fill="#FFFFFF" />
          <rect x="6.4" y="0" width="17.6" height="18" fill="#01411C" />
          <circle cx="15.4" cy="9" r="4.1" fill="#FFFFFF" />
          <circle cx="16.8" cy="8.1" r="3.4" fill="#01411C" />
          <circle cx="17.5" cy="6.8" r="1" fill="#FFFFFF" />
        </>
      );
    case "MY":
      return (
        <>
          {HorizontalStripes([
            "#CC0001",
            "#FFFFFF",
            "#CC0001",
            "#FFFFFF",
            "#CC0001",
            "#FFFFFF",
            "#CC0001",
          ])}
          <rect x="0" y="0" width="12" height="9.6" fill="#010066" />
          <circle cx="5.2" cy="4.8" r="2.6" fill="#FFCC00" />
          <circle cx="6.3" cy="4.8" r="2.2" fill="#010066" />
          <circle cx="8.7" cy="4.8" r="1.2" fill="#FFCC00" />
        </>
      );
    case "ID":
      return HorizontalStripes(["#CE1126", "#FFFFFF"]);
    case "PL":
      return HorizontalStripes(["#FFFFFF", "#DC143C"]);
    case "PH":
      return (
        <>
          <rect x="0" y="0" width="24" height="9.2" fill="#0038A8" />
          <rect x="0" y="9" width="24" height="9" fill="#CE1126" />
          <polygon points="0,0 11,9 0,18" fill="#FFFFFF" />
          <circle cx="4.2" cy="9" r="2.1" fill="#FCD116" />
        </>
      );
    case "TH":
      return (
        <>
          <rect x="0" y="0" width="24" height="3.1" fill="#A51931" />
          <rect x="0" y="3" width="24" height="3.1" fill="#F4F5F8" />
          <rect x="0" y="6" width="24" height="6.1" fill="#2D2A4A" />
          <rect x="0" y="12" width="24" height="3.1" fill="#F4F5F8" />
          <rect x="0" y="15" width="24" height="3" fill="#A51931" />
        </>
      );
    case "VN":
      return (
        <>
          <rect width="24" height="18" fill="#DA251D" />
          <polygon
            points="12,4 13.4,8 17.6,8 14.2,10.5 15.5,14.5 12,12 8.5,14.5 9.8,10.5 6.4,8 10.6,8"
            fill="#FFFF00"
          />
        </>
      );
    case "ES":
      return (
        <>
          <rect x="0" y="0" width="24" height="4.6" fill="#AA151B" />
          <rect x="0" y="4.5" width="24" height="9.1" fill="#F1BF00" />
          <rect x="0" y="13.5" width="24" height="4.5" fill="#AA151B" />
          <rect x="5" y="6.8" width="3.2" height="4.4" rx="1" fill="#AA151B" />
        </>
      );
    case "NL":
      return HorizontalStripes(["#AE1C28", "#FFFFFF", "#21468B"]);
    case "CH":
      return (
        <>
          <rect width="24" height="18" fill="#D52B1E" />
          <rect x="10.2" y="3.8" width="3.6" height="10.4" fill="#FFFFFF" />
          <rect x="6.8" y="7.2" width="10.4" height="3.6" fill="#FFFFFF" />
        </>
      );
    case "SE":
      return (
        <>
          <rect width="24" height="18" fill="#006AA7" />
          <rect x="7" y="0" width="3.4" height="18" fill="#FECC00" />
          <rect x="0" y="7.3" width="24" height="3.4" fill="#FECC00" />
        </>
      );
    case "NO":
      return (
        <>
          <rect width="24" height="18" fill="#BA0C2F" />
          <rect x="6.2" y="0" width="4.4" height="18" fill="#FFFFFF" />
          <rect x="0" y="6.8" width="24" height="4.4" fill="#FFFFFF" />
          <rect x="7.2" y="0" width="2.4" height="18" fill="#00205B" />
          <rect x="0" y="7.8" width="24" height="2.4" fill="#00205B" />
        </>
      );
    case "DK":
      return (
        <>
          <rect width="24" height="18" fill="#C60C30" />
          <rect x="6.8" y="0" width="3.2" height="18" fill="#FFFFFF" />
          <rect x="0" y="7.4" width="24" height="3.2" fill="#FFFFFF" />
        </>
      );
    case "PT":
      return (
        <>
          <rect x="0" y="0" width="9.5" height="18" fill="#006600" />
          <rect x="9.3" y="0" width="14.7" height="18" fill="#FF0000" />
          <circle cx="9.4" cy="9" r="3.4" fill="#FFFF00" stroke="#1D4ED8" strokeWidth="0.9" />
        </>
      );
    case "BR":
      return (
        <>
          <rect width="24" height="18" fill="#009739" />
          <polygon points="12,2.2 21.5,9 12,15.8 2.5,9" fill="#FEDD00" />
          <circle cx="12" cy="9" r="3.4" fill="#012169" />
          <path d="M8.8,8.5 Q12,10.2 15.2,8.8" stroke="#FFFFFF" strokeWidth="0.8" fill="none" />
        </>
      );
    case "MX":
      return (
        <>
          {VerticalStripes(["#006847", "#FFFFFF", "#CE1126"])}
          <circle cx="12" cy="9" r="2.1" fill="#8B5A2B" />
        </>
      );
    case "ZA":
      return (
        <>
          <rect x="0" y="0" width="24" height="9.2" fill="#DE3831" />
          <rect x="0" y="9" width="24" height="9" fill="#002395" />
          <path d="M0,0 L11,9 L0,18" fill="#111111" stroke="#FFB612" strokeWidth="1.6" />
          <path d="M0,1.6 L10.2,9 L24,9 M0,16.4 L10.2,9" stroke="#FFFFFF" strokeWidth="3.6" fill="none" />
          <path d="M0,1.6 L10.2,9 L24,9 M0,16.4 L10.2,9" stroke="#007A4D" strokeWidth="2.2" fill="none" />
        </>
      );
    case "KE":
      return (
        <>
          <rect x="0" y="0" width="24" height="5.5" fill="#111111" />
          <rect x="0" y="5.5" width="24" height="1.2" fill="#FFFFFF" />
          <rect x="0" y="6.7" width="24" height="4.6" fill="#BB0000" />
          <rect x="0" y="11.3" width="24" height="1.2" fill="#FFFFFF" />
          <rect x="0" y="12.5" width="24" height="5.5" fill="#006600" />
          <ellipse cx="12" cy="9" rx="2" ry="4" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.7" />
        </>
      );
    case "IL":
      return (
        <>
          <rect width="24" height="18" fill="#FFFFFF" />
          <rect x="0" y="2.2" width="24" height="2.4" fill="#0038B8" />
          <rect x="0" y="13.4" width="24" height="2.4" fill="#0038B8" />
          <polygon points="12,5.6 15,10.8 9,10.8" fill="none" stroke="#0038B8" strokeWidth="0.9" />
          <polygon points="12,12.4 15,7.2 9,7.2" fill="none" stroke="#0038B8" strokeWidth="0.9" />
        </>
      );
    case "TR":
      return (
        <>
          <rect width="24" height="18" fill="#E30A17" />
          <circle cx="10.2" cy="9" r="4.2" fill="#FFFFFF" />
          <circle cx="11.4" cy="9" r="3.4" fill="#E30A17" />
          <polygon
            points="15.8,7.3 16.4,8.6 17.8,8.6 16.7,9.5 17.1,10.8 15.8,10 14.5,10.8 14.9,9.5 13.8,8.6 15.2,8.6"
            fill="#FFFFFF"
          />
        </>
      );
    default:
      return (
        <>
          <rect width="24" height="18" fill="#1E293B" />
          <circle cx="12" cy="9" r="5" fill="#D4AF37" />
        </>
      );
  }
}

function CountryFlag({ iso = "IN", className = "" }) {
  const code = String(iso || "IN").trim().toUpperCase();
  return (
    <svg
      className={`country-flag-svg ${className}`.trim()}
      viewBox="0 0 24 18"
      width="24"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      {renderFlagArtwork(code)}
    </svg>
  );
}

export default CountryFlag;
