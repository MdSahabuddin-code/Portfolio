const toSvgDataUri = (svg) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    svg.replace(/\s+/g, " ").trim()
  )}`;

// Portrait 3:4 & Square 1:1 previews matching "From Digital Ideas To Real-World Solutions."
export const webDevelopmentPreviewSvg = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440">
  <defs>
    <linearGradient id="webBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A1917"/>
      <stop offset="100%" stop-color="#111110"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E6CE9D"/>
      <stop offset="100%" stop-color="#A78C5A"/>
    </linearGradient>
  </defs>
  <rect width="360" height="440" fill="url(#webBg)"/>
  <circle cx="290" cy="95" r="90" fill="#D6BD8B" opacity="0.08"/>
  <circle cx="70" cy="360" r="85" fill="#4A90E2" opacity="0.08"/>

  <!-- Browser Window -->
  <rect x="22" y="26" width="316" height="388" rx="18" fill="#20201E" stroke="#D6BD8B" stroke-opacity="0.35" stroke-width="1.5"/>
  <path d="M22 44 C22 34 30 26 40 26 L320 26 C330 26 338 34 338 44 L338 62 L22 62 Z" fill="#282623"/>
  <circle cx="44" cy="44" r="4.5" fill="#E06C75"/>
  <circle cx="59" cy="44" r="4.5" fill="#D6BD8B"/>
  <circle cx="74" cy="44" r="4.5" fill="#68B684"/>
  <rect x="98" y="35" width="164" height="18" rx="9" fill="#171717" stroke="#3B3935"/>
  <text x="180" y="47.5" text-anchor="middle" fill="#BDB5A7" font-family="Inter,Segoe UI,sans-serif" font-size="9.5" letter-spacing="0.4">s-devworks.studio</text>

  <!-- Studio Top Nav -->
  <text x="42" y="92" fill="#D6BD8B" font-family="Playfair Display,Georgia,serif" font-size="13" font-weight="700" letter-spacing="1.2">STUDIO.</text>
  <text x="208" y="91" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="9">Home</text>
  <text x="247" y="91" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="9">Work</text>
  <text x="284" y="91" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="9" font-weight="600">Contact</text>
  <line x1="42" y1="103" x2="318" y2="103" stroke="#3B3935" stroke-width="1"/>

  <!-- Hero Split -->
  <text x="42" y="132" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="2">01 / WEB DEVELOPMENT</text>
  <text x="42" y="168" fill="#F3EFE6" font-family="Playfair Display,Georgia,serif" font-size="27" font-weight="600">Ideas into</text>
  <text x="42" y="199" fill="#D6BD8B" font-family="Playfair Display,Georgia,serif" font-size="27" font-style="italic">experiences.</text>
  <line x1="42" y1="214" x2="112" y2="214" stroke="url(#goldGrad)" stroke-width="2" stroke-linecap="round"/>
  <text x="42" y="236" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="10.5">Responsive websites, e-commerce</text>
  <text x="42" y="252" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="10.5">&amp; custom web platforms built fast.</text>

  <!-- CTA Pill -->
  <rect x="42" y="270" width="114" height="30" rx="15" fill="url(#goldGrad)"/>
  <text x="99" y="288.5" text-anchor="middle" fill="#171717" font-family="Inter,sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.8">EXPLORE WEB ↗</text>

  <!-- Orbital Emblem -->
  <circle cx="272" cy="222" r="40" fill="#171717" stroke="#D6BD8B" stroke-opacity="0.35" stroke-dasharray="4 4"/>
  <circle cx="272" cy="222" r="24" fill="#D6BD8B" fill-opacity="0.14" stroke="#D6BD8B"/>
  <text x="272" y="230" text-anchor="middle" fill="#D6BD8B" font-family="Playfair Display,Georgia,serif" font-size="24" font-weight="700">S</text>

  <!-- Feature Cards Strip -->
  <rect x="42" y="322" width="84" height="58" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="53" y="344" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="9" font-weight="700">SEO</text>
  <text x="53" y="362" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="10.5" font-weight="600">99 Score</text>

  <rect x="138" y="322" width="84" height="58" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="149" y="344" fill="#4A90E2" font-family="Inter,sans-serif" font-size="9" font-weight="700">UI / UX</text>
  <text x="149" y="362" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="10.5" font-weight="600">320–16K</text>

  <rect x="234" y="322" width="84" height="58" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="245" y="344" fill="#68B684" font-family="Inter,sans-serif" font-size="9" font-weight="700">STACK</text>
  <text x="245" y="362" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="10.5" font-weight="600">MERN / API</text>

  <text x="180" y="401" text-anchor="middle" fill="#8C857B" font-family="Inter,sans-serif" font-size="8.5" letter-spacing="1.8">WEB DEVELOPMENT</text>
</svg>
`);

export const applicationDevelopmentPreviewSvg = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440">
  <defs>
    <linearGradient id="appBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#19191B"/>
      <stop offset="100%" stop-color="#111112"/>
    </linearGradient>
    <linearGradient id="cardGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2D2820"/>
      <stop offset="100%" stop-color="#1D1C1A"/>
    </linearGradient>
  </defs>
  <rect width="360" height="440" fill="url(#appBg)"/>
  <circle cx="180" cy="210" r="145" fill="#D6BD8B" opacity="0.07"/>

  <!-- Phone Frame -->
  <rect x="64" y="24" width="232" height="392" rx="34" fill="#20201E" stroke="#D6BD8B" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="138" y="36" width="84" height="14" rx="7" fill="#111110"/>
  <text x="86" y="64" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="9.5" font-weight="600">9:41</text>
  <text x="244" y="64" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="9">● ● ●</text>

  <!-- Greeting -->
  <text x="86" y="92" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8" font-weight="700" letter-spacing="1.6">02 / APPLICATION DEV</text>
  <text x="86" y="116" fill="#F3EFE6" font-family="Playfair Display,Georgia,serif" font-size="20" font-weight="600">Welcome back.</text>
  <text x="86" y="132" fill="#9E9689" font-family="Inter,sans-serif" font-size="9.5">Every screen, one smooth flow.</text>

  <!-- Overview Balance Card -->
  <rect x="84" y="146" width="192" height="74" rx="14" fill="url(#cardGlow)" stroke="#D6BD8B" stroke-opacity="0.35"/>
  <text x="98" y="166" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8" font-weight="700" letter-spacing="1.2">TOTAL OVERVIEW</text>
  <text x="98" y="193" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="22" font-weight="700">₹ 48,250</text>
  <text x="98" y="210" fill="#68B684" font-family="Inter,sans-serif" font-size="9" font-weight="600">+12.8% this month</text>

  <!-- Two Stats -->
  <rect x="84" y="232" width="90" height="58" rx="12" fill="#171717" stroke="#3B3935"/>
  <text x="96" y="252" fill="#9E9689" font-family="Inter,sans-serif" font-size="9">Orders</text>
  <text x="96" y="274" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="17" font-weight="700">128</text>

  <rect x="186" y="232" width="90" height="58" rx="12" fill="#171717" stroke="#3B3935"/>
  <text x="198" y="252" fill="#9E9689" font-family="Inter,sans-serif" font-size="9">Customers</text>
  <text x="198" y="274" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="17" font-weight="700">64</text>

  <!-- Activity Bars -->
  <text x="86" y="312" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="1">RECENT ACTIVITY</text>
  <rect x="86" y="322" width="188" height="12" rx="6" fill="#2A2824"/>
  <rect x="86" y="322" width="136" height="12" rx="6" fill="#D6BD8B"/>
  <rect x="86" y="340" width="188" height="12" rx="6" fill="#2A2824"/>
  <rect x="86" y="340" width="108" height="12" rx="6" fill="#4A90E2"/>
  <rect x="86" y="358" width="188" height="12" rx="6" fill="#2A2824"/>
  <rect x="86" y="358" width="154" height="12" rx="6" fill="#68B684"/>

  <!-- Bottom Tab Bar -->
  <rect x="84" y="380" width="192" height="24" rx="10" fill="#151514"/>
  <circle cx="114" cy="392" r="4" fill="#D6BD8B"/>
  <circle cx="158" cy="392" r="4" fill="#6E685F"/>
  <circle cx="202" cy="392" r="4" fill="#6E685F"/>
  <circle cx="246" cy="392" r="4" fill="#6E685F"/>
</svg>
`);

export const customSoftwareDashboardSvg = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440">
  <defs>
    <linearGradient id="dashBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#171717"/>
      <stop offset="100%" stop-color="#121210"/>
    </linearGradient>
    <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E6CE9D"/>
      <stop offset="100%" stop-color="#9B7942"/>
    </linearGradient>
  </defs>
  <rect width="360" height="440" fill="url(#dashBg)"/>
  <circle cx="290" cy="350" r="105" fill="#D6BD8B" opacity="0.07"/>

  <!-- Main Dashboard Frame -->
  <rect x="20" y="26" width="320" height="388" rx="18" fill="#20201E" stroke="#D6BD8B" stroke-opacity="0.4" stroke-width="1.5"/>

  <!-- Sidebar -->
  <rect x="20" y="26" width="54" height="388" rx="18" fill="#181816"/>
  <rect x="56" y="26" width="18" height="388" fill="#181816"/>
  <line x1="74" y1="26" x2="74" y2="414" stroke="#3B3935" stroke-width="1"/>
  <text x="47" y="58" text-anchor="middle" fill="#F3EFE6" font-family="Playfair Display,Georgia,serif" font-size="16" font-weight="700">S<tspan fill="#D6BD8B">.</tspan></text>
  <rect x="33" y="82" width="28" height="28" rx="8" fill="#D6BD8B" fill-opacity="0.2" stroke="#D6BD8B"/>
  <rect x="37" y="124" width="20" height="20" rx="6" fill="#2A2825"/>
  <rect x="37" y="158" width="20" height="20" rx="6" fill="#2A2825"/>
  <rect x="37" y="192" width="20" height="20" rx="6" fill="#2A2825"/>
  <rect x="37" y="226" width="20" height="20" rx="6" fill="#2A2825"/>

  <!-- Header -->
  <text x="90" y="52" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8" font-weight="700" letter-spacing="1.4">03 / CUSTOM SOFTWARE</text>
  <rect x="256" y="40" width="70" height="17" rx="8.5" fill="#2A2824" stroke="#D6BD8B" stroke-opacity="0.4"/>
  <text x="291" y="51.5" text-anchor="middle" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="7.5" font-weight="700">ADMIN PANEL</text>

  <text x="90" y="79" fill="#F3EFE6" font-family="Playfair Display,Georgia,serif" font-size="18" font-weight="600">Dashboard</text>
  <text x="90" y="94" fill="#9E9689" font-family="Inter,sans-serif" font-size="9">Business Overview · Live Sync</text>

  <!-- 3 KPI Cards -->
  <rect x="90" y="108" width="76" height="62" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="98" y="124" fill="#9E9689" font-family="Inter,sans-serif" font-size="7">SALES</text>
  <text x="98" y="144" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="12.5" font-weight="700">₹82,450</text>
  <text x="98" y="159" fill="#68B684" font-family="Inter,sans-serif" font-size="8" font-weight="600">▲ 8.4%</text>

  <rect x="172" y="108" width="76" height="62" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="180" y="124" fill="#9E9689" font-family="Inter,sans-serif" font-size="7">PRODUCTS</text>
  <text x="180" y="144" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="12.5" font-weight="700">248</text>
  <text x="180" y="159" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8">In stock</text>

  <rect x="254" y="108" width="72" height="62" rx="10" fill="#171717" stroke="#3B3935"/>
  <text x="262" y="124" fill="#9E9689" font-family="Inter,sans-serif" font-size="7">ORDERS</text>
  <text x="262" y="144" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="12.5" font-weight="700">126</text>
  <text x="262" y="159" fill="#4A90E2" font-family="Inter,sans-serif" font-size="8">Active</text>

  <!-- Sales Activity Chart -->
  <rect x="90" y="182" width="236" height="114" rx="12" fill="#171717" stroke="#3B3935"/>
  <text x="104" y="202" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="8" font-weight="700" letter-spacing="1">SALES ACTIVITY</text>
  <text x="275" y="202" fill="#9E9689" font-family="Inter,sans-serif" font-size="7.5">THIS WEEK</text>

  <rect x="110" y="254" width="16" height="28" rx="4" fill="#3A352C"/>
  <rect x="138" y="238" width="16" height="44" rx="4" fill="#5A4F3C"/>
  <rect x="166" y="246" width="16" height="36" rx="4" fill="#4A90E2" fill-opacity="0.7"/>
  <rect x="194" y="220" width="16" height="62" rx="4" fill="url(#barGold)"/>
  <rect x="222" y="240" width="16" height="42" rx="4" fill="#5A4F3C"/>
  <rect x="250" y="212" width="16" height="70" rx="4" fill="url(#barGold)"/>
  <rect x="278" y="228" width="16" height="54" rx="4" fill="#D6BD8B"/>

  <!-- Recent Transactions -->
  <rect x="90" y="308" width="236" height="88" rx="12" fill="#171717" stroke="#3B3935"/>
  <text x="104" y="328" fill="#BDB5A7" font-family="Inter,sans-serif" font-size="8" font-weight="700" letter-spacing="1">RECENT TRANSACTIONS</text>
  <circle cx="108" cy="349" r="3.5" fill="#68B684"/>
  <text x="118" y="352" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="9.5">Order #1024</text>
  <text x="312" y="352" text-anchor="end" fill="#68B684" font-family="Inter,sans-serif" font-size="9" font-weight="600">Completed</text>

  <line x1="104" y1="364" x2="312" y2="364" stroke="#282623"/>
  <circle cx="108" cy="378" r="3.5" fill="#D6BD8B"/>
  <text x="118" y="381" fill="#F3EFE6" font-family="Inter,sans-serif" font-size="9.5">Order #1025</text>
  <text x="312" y="381" text-anchor="end" fill="#D6BD8B" font-family="Inter,sans-serif" font-size="9" font-weight="600">Processing</text>
</svg>
`);
