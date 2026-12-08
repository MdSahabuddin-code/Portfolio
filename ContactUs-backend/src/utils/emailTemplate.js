/**
 * Responsive, table-safe HTML and plain-text email builders for:
 *  1) Internal Team Notification (sent to active studio receivers)
 *  2) Client Confirmation Auto-Reply (sent to the visitor immediately)
 *
 * Brand consistency: "S-DevWorks" uses a single hyphen "-" with
 * Gold (#D6BD8B) "S", Blue (#4B8DF8) "-Dev", Gold (#D6BD8B) "Works".
 * Responsive layout adapts cleanly from 320px mobile to 16K monitors.
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSubmittedDate(submittedAt) {
  return new Date(submittedAt || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  });
}

function formatReferenceId(referenceId) {
  if (!referenceId) return 'SDW-PENDING';
  const raw = String(referenceId).trim();
  return `SDW-${raw.slice(-8).toUpperCase()}`;
}

function buildWordmark(titleFont = 22) {
  return `<span style="font-family:Georgia,'Times New Roman',serif;font-size:${titleFont}px;font-weight:700;letter-spacing:0.4px;line-height:1.1;"><span style="color:#D6BD8B;">S</span><span style="color:#4B8DF8;">-Dev</span><span style="color:#D6BD8B;">Works</span></span>`;
}

function buildBrandLogo(logoCid, width = 200, compact = false) {
  if (logoCid) {
    return `<img src="cid:${escapeHtml(logoCid)}" alt="S-DevWorks Logo" width="${width}" style="display:block;width:${width}px;max-width:100%;height:auto;border:0;" />`;
  }

  const badgeSize = compact ? 36 : 44;
  const badgeFont = compact ? 18 : 22;
  const titleFont = compact ? 18 : 23;
  const subFont = compact ? 8.5 : 9.5;

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="width:${badgeSize}px;height:${badgeSize}px;border-radius:50%;border:2px solid #D6BD8B;background:#1A1916;color:#D6BD8B;font-family:Georgia,'Times New Roman',serif;font-size:${badgeFont}px;font-weight:700;text-align:center;vertical-align:middle;line-height:${badgeSize}px;">S</td>
      <td style="padding-left:12px;vertical-align:middle;">
        <div>${buildWordmark(titleFont)}</div>
        <div style="padding-top:3px;color:#BDB5A7;font-family:Arial,Helvetica,sans-serif;font-size:${subFont}px;font-weight:700;letter-spacing:1.7px;">CODE &middot; BUILD &middot; INNOVATE</div>
      </td>
    </tr>
  </table>`;
}

function buildSharedHead(titleText) {
  return `<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${escapeHtml(titleText)}</title>
  <style>
    @keyframes sdwDotPulse {
      0%, 100% { opacity: 0.45; transform: scale(0.92); }
      50% { opacity: 1; transform: scale(1.1); }
    }
    @keyframes sdwBarSweep {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    @keyframes sdwCardEnter {
      0% { opacity: 0.9; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .sdw-pulse-dot {
      animation: sdwDotPulse 2.2s ease-in-out infinite;
    }
    .sdw-shimmer-bar {
      background-size: 200% 100% !important;
      animation: sdwBarSweep 5s ease infinite;
    }
    .sdw-animate-card {
      animation: sdwCardEnter 0.55s ease both;
    }
    @media only screen and (max-width: 620px) {
      .sdw-outer-pad {
        padding: 14px 8px !important;
      }
      .sdw-shell {
        border-radius: 14px !important;
      }
      .sdw-pad {
        padding: 22px 18px !important;
      }
      .sdw-pad-inner {
        padding: 16px 14px !important;
      }
      .sdw-hero-title {
        font-size: 22px !important;
        line-height: 1.28 !important;
      }
      .sdw-stack {
        display: block !important;
        width: 100% !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        text-align: left !important;
        box-sizing: border-box !important;
      }
      .sdw-stack-top {
        padding-top: 14px !important;
      }
      .sdw-half-cell {
        display: block !important;
        width: 100% !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-bottom: 14px !important;
        box-sizing: border-box !important;
      }
      .sdw-step-cell {
        display: block !important;
        width: 100% !important;
        border-right: none !important;
        border-bottom: 1px solid #e5ded1 !important;
        padding: 14px 16px !important;
        box-sizing: border-box !important;
      }
      .sdw-step-cell-last {
        display: block !important;
        width: 100% !important;
        border-bottom: none !important;
        padding: 14px 16px !important;
        box-sizing: border-box !important;
      }
      .sdw-cta-btn {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
        box-sizing: border-box !important;
      }
    }
    @media only screen and (min-width: 2200px) {
      .sdw-outer-pad {
        padding: 56px 24px !important;
      }
      .sdw-shell {
        max-width: 780px !important;
      }
      .sdw-hero-title {
        font-size: 32px !important;
      }
    }
  </style>
</head>`;
}

function buildCompanySignatureBlock(logoCid, senderEmail) {
  const contactMail = escapeHtml(senderEmail || 'sdevworks.official@gmail.com');
  const smallLogo = buildBrandLogo(logoCid, 140, true);

  return `
  <tr>
    <td class="sdw-pad" style="padding:26px 34px;background:#151412;border-top:1px solid #2b2924;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="top" style="padding-bottom:16px;">
            ${smallLogo}
          </td>
        </tr>
        <tr>
          <td style="border-left:3px solid #D6BD8B;padding-left:14px;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:700;">
              ${buildWordmark(16)} <span style="color:#f3efe6;">Digital Studio</span>
            </div>
            <div style="padding-top:4px;color:#D6BD8B;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.4px;">Custom Web Design, Full-Stack &amp; App Development</div>
            <div style="padding-top:8px;color:#b8b1a4;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.65;word-break:break-word;">
              Leadership: <strong style="color:#f3efe6;">MD. Sahabuddin</strong> &amp; <strong style="color:#f3efe6;">Debjit Das</strong> (Co-Founders)<br />
              Email: <a href="mailto:${contactMail}" style="color:#D6BD8B;text-decoration:none;word-break:break-all;">${contactMail}</a> &nbsp;&middot;&nbsp; Kolkata, West Bengal, India
            </div>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

function buildEnquiryDetailsCard({ refCode, safeName, safeEmail, safePhone, formattedDate, message }) {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5ded1;border-radius:14px;background:#fcfaf6;overflow:hidden;">
    <tr>
      <td class="sdw-pad-inner" style="padding:14px 20px;background:#f4efe5;border-bottom:1px solid #e5ded1;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="sdw-stack" style="color:#876531;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;">ENQUIRY DETAILS</td>
            <td class="sdw-stack sdw-stack-top" align="right" style="color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.8px;">REF: ${escapeHtml(refCode)}</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td class="sdw-pad-inner" style="padding:18px 20px;border-bottom:1px solid #ebe4d8;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td class="sdw-half-cell" width="50%" valign="top" style="padding-right:12px;padding-bottom:14px;">
              <div style="color:#9b7942;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">FULL NAME</div>
              <div style="padding-top:5px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;word-break:break-word;">${safeName}</div>
            </td>
            <td class="sdw-half-cell" width="50%" valign="top" style="padding-left:12px;padding-bottom:14px;">
              <div style="color:#9b7942;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">EMAIL ADDRESS</div>
              <div style="padding-top:5px;font-family:Arial,Helvetica,sans-serif;font-size:14px;word-break:break-all;">
                <a href="mailto:${safeEmail}" style="color:#876531;font-weight:600;text-decoration:none;">${safeEmail}</a>
              </div>
            </td>
          </tr>
          <tr>
            <td class="sdw-half-cell" width="50%" valign="top" style="padding-right:12px;">
              <div style="color:#9b7942;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">CONTACT NUMBER</div>
              <div style="padding-top:5px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;word-break:break-word;">${safePhone}</div>
            </td>
            <td class="sdw-half-cell" width="50%" valign="top" style="padding-left:12px;padding-bottom:0;">
              <div style="color:#9b7942;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">SUBMITTED AT (IST)</div>
              <div style="padding-top:5px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;">${escapeHtml(formattedDate)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td class="sdw-pad-inner" style="padding:18px 20px;">
        <div style="color:#9b7942;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;margin-bottom:8px;">PROJECT QUERY / REQUIREMENTS</div>
        <div style="padding:16px 18px;color:#2c2924;background:#ffffff;border:1px solid #e5ded1;border-left:3px solid #D6BD8B;border-radius:10px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.8;white-space:pre-wrap;word-break:break-word;">${escapeHtml(message)}</div>
      </td>
    </tr>
  </table>`;
}

/**
 * 1) Team / Admin notification HTML email
 */
function buildContactEmailHtml({
  referenceId,
  name,
  email,
  countryCode,
  phone,
  fullPhone,
  message,
  ipAddress,
  submittedAt,
  senderEmail,
  logoCid,
}) {
  const refCode = formatReferenceId(referenceId);
  const formattedDate = formatSubmittedDate(submittedAt);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const displayPhone = fullPhone || (countryCode && phone ? `${countryCode} ${phone}` : phone) || 'Not provided';
  const safePhone = escapeHtml(displayPhone);
  const logo = buildBrandLogo(logoCid, 210);

  return `<!doctype html>
<html lang="en">
${buildSharedHead(`New Contact Enquiry [${refCode}] - S-DevWorks`)}
<body style="margin:0;padding:0;background:#ede9e0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ede9e0;">
    <tr>
      <td class="sdw-outer-pad" align="center" style="padding:32px 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="sdw-shell sdw-animate-card" style="width:100%;max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #dfd8ca;border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(23,23,23,0.12);">
          <tr>
            <td class="sdw-shimmer-bar" style="height:4px;background:linear-gradient(90deg,#D6BD8B,#4B8DF8,#D6BD8B);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="sdw-pad" style="padding:30px 34px;background:#171717;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="sdw-stack" valign="middle">${logo}</td>
                  <td class="sdw-stack sdw-stack-top" align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(214,189,139,0.14);border:1px solid rgba(214,189,139,0.45);color:#D6BD8B;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">
                      <span class="sdw-pulse-dot" style="color:#4ade80;">&#9679;</span>&nbsp; NEW ENQUIRY
                    </span>
                  </td>
                </tr>
              </table>
              <div class="sdw-hero-title" style="margin-top:22px;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;">New Project Enquiry Received.</div>
              <div style="margin-top:8px;color:#bdb5a7;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.65;">
                A prospective client submitted an enquiry via the S-DevWorks website. Automatic acknowledgement has also been dispatched to the client.
              </div>
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:26px 34px 10px;">
              ${buildEnquiryDetailsCard({ refCode, safeName, safeEmail, safePhone, formattedDate, message })}
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:18px 34px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="sdw-stack">
                    <a class="sdw-cta-btn" href="mailto:${safeEmail}?subject=${encodeURIComponent(`Re: Your S-DevWorks Enquiry (${refCode})`)}" style="display:inline-block;padding:13px 24px;border-radius:999px;background:#9b7942;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.2px;text-decoration:none;">
                      REPLY TO ${safeName.toUpperCase()} &#8599;
                    </a>
                  </td>
                  <td class="sdw-stack sdw-stack-top" align="right" style="color:#777064;font-family:Arial,Helvetica,sans-serif;font-size:11px;">
                    Origin IP: ${ipAddress ? escapeHtml(ipAddress) : 'Unknown'}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${buildCompanySignatureBlock(logoCid, senderEmail)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildContactEmailText({
  referenceId,
  name,
  email,
  countryCode,
  phone,
  fullPhone,
  message,
  ipAddress,
  submittedAt,
  senderEmail,
}) {
  const refCode = formatReferenceId(referenceId);
  const displayPhone = fullPhone || (countryCode && phone ? `${countryCode} ${phone}` : phone) || 'Not provided';
  return [
    `S-DevWorks | New Contact Enquiry (${refCode})`,
    '================================================',
    `Reference ID: ${refCode}`,
    `Full Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${displayPhone}`,
    `Received (IST): ${formatSubmittedDate(submittedAt)}`,
    '',
    'Project Query / Requirements',
    '----------------------------',
    message,
    '',
    `Origin IP: ${ipAddress || 'Unknown'}`,
    '',
    '---',
    'S-DevWorks Digital Studio | MD. Sahabuddin & Debjit Das (Co-Founders)',
    `Email: ${senderEmail || 'sdevworks.official@gmail.com'} | Kolkata, West Bengal, India`,
  ].join('\n');
}

/**
 * 2) User Confirmation Auto-Reply HTML Email
 */
function buildUserConfirmationEmailHtml({
  referenceId,
  name,
  email,
  countryCode,
  phone,
  fullPhone,
  message,
  submittedAt,
  senderEmail,
  logoCid,
}) {
  const refCode = formatReferenceId(referenceId);
  const formattedDate = formatSubmittedDate(submittedAt);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const displayPhone = fullPhone || (countryCode && phone ? `${countryCode} ${phone}` : phone) || 'Not provided';
  const safePhone = escapeHtml(displayPhone);
  const logo = buildBrandLogo(logoCid, 210);

  return `<!doctype html>
<html lang="en">
${buildSharedHead(`Enquiry Received (${refCode}) - S-DevWorks`)}
<body style="margin:0;padding:0;background:#ede9e0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ede9e0;">
    <tr>
      <td class="sdw-outer-pad" align="center" style="padding:32px 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="sdw-shell sdw-animate-card" style="width:100%;max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #dfd8ca;border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(23,23,23,0.12);">
          <tr>
            <td class="sdw-shimmer-bar" style="height:4px;background:linear-gradient(90deg,#D6BD8B,#4B8DF8,#16a34a,#D6BD8B);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:32px 34px;background:#171717;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="sdw-stack" valign="middle">${logo}</td>
                  <td class="sdw-stack sdw-stack-top" align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 13px;border-radius:999px;background:rgba(74,222,128,0.14);border:1px solid rgba(74,222,128,0.45);color:#86efac;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">
                      <span class="sdw-pulse-dot">&#10003;</span>&nbsp; ENQUIRY RECEIVED
                    </span>
                  </td>
                </tr>
              </table>

              <div class="sdw-hero-title" style="margin-top:24px;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:29px;line-height:1.25;">
                Thank you for reaching out, ${safeName}.
              </div>
              <div style="margin-top:10px;color:#d8d1c5;font-family:Arial,Helvetica,sans-serif;font-size:14.5px;line-height:1.75;">
                Your queries have <strong style="color:#86efac;">successfully reached our team</strong>. Our team will carefully review your requirements and connect with you within <strong style="color:#D6BD8B;">1 to 3 business working days</strong>.
              </div>
            </td>
          </tr>

          <!-- Transparent 3-Stage Process Tracker -->
          <tr>
            <td class="sdw-pad" style="padding:26px 34px 8px;">
              <div style="color:#876531;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;margin-bottom:12px;">WHAT HAPPENS NEXT &middot; PROCESS TRANSPARENCY</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5ded1;border-radius:14px;background:#faf7f1;overflow:hidden;">
                <tr>
                  <td class="sdw-step-cell" width="33.33%" valign="top" style="padding:16px 14px;border-right:1px solid #e5ded1;">
                    <div style="display:inline-block;padding:3px 9px;border-radius:999px;background:#dcfce7;color:#15803d;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1px;">01 &middot; DONE &#10003;</div>
                    <div style="padding-top:8px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;">Query Logged</div>
                    <div style="padding-top:4px;color:#6c6559;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.5;">Delivered safely to our studio inbox.</div>
                  </td>
                  <td class="sdw-step-cell" width="33.33%" valign="top" style="padding:16px 14px;border-right:1px solid #e5ded1;">
                    <div style="display:inline-block;padding:3px 9px;border-radius:999px;background:#fef3c7;color:#9b6717;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1px;">02 &middot; IN PROGRESS</div>
                    <div style="padding-top:8px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;">Scope Review</div>
                    <div style="padding-top:4px;color:#6c6559;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.5;">Our founders evaluate timeline &amp; approach.</div>
                  </td>
                  <td class="sdw-step-cell-last" width="33.33%" valign="top" style="padding:16px 14px;">
                    <div style="display:inline-block;padding:3px 9px;border-radius:999px;background:#f3efe6;color:#7c6e58;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1px;">03 &middot; 1-3 DAYS</div>
                    <div style="padding-top:8px;color:#25231f;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;">Direct Connect</div>
                    <div style="padding-top:4px;color:#6c6559;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.5;">We reach back via email or phone.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Submitted Copy Summary -->
          <tr>
            <td class="sdw-pad" style="padding:20px 34px 12px;">
              ${buildEnquiryDetailsCard({ refCode, safeName, safeEmail, safePhone, formattedDate, message })}
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:12px 34px 28px;">
              <div style="padding:14px 18px;border-radius:12px;background:#f4efe5;color:#5c554b;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.7;">
                Need to share additional files or details right away? Simply reply directly to this email citing reference <strong style="color:#25231f;">${escapeHtml(refCode)}</strong>.
              </div>
            </td>
          </tr>

          ${buildCompanySignatureBlock(logoCid, senderEmail)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildUserConfirmationEmailText({
  referenceId,
  name,
  email,
  countryCode,
  phone,
  fullPhone,
  message,
  submittedAt,
  senderEmail,
}) {
  const refCode = formatReferenceId(referenceId);
  const displayPhone = fullPhone || (countryCode && phone ? `${countryCode} ${phone}` : phone) || 'Not provided';
  return [
    `Dear ${name},`,
    '',
    'Thank you for contacting S-DevWorks Digital Studio.',
    'Your queries have successfully reached our team. Our team will contact you soon within 1 to 3 business working days.',
    '',
    `Reference ID: ${refCode}`,
    `Full Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${displayPhone}`,
    `Submitted At (IST): ${formatSubmittedDate(submittedAt)}`,
    '',
    'Your Submitted Query',
    '--------------------',
    message,
    '',
    'Process Transparency:',
    '01. Query Logged [Completed]',
    '02. Scope & Technical Review [In Progress]',
    '03. Direct Response [Within 1 to 3 Business Working Days]',
    '',
    '---',
    'S-DevWorks Digital Studio | MD. Sahabuddin & Debjit Das (Co-Founders)',
    `Email: ${senderEmail || 'sdevworks.official@gmail.com'} | Kolkata, West Bengal, India`,
  ].join('\n');
}

module.exports = {
  buildContactEmailHtml,
  buildContactEmailText,
  buildUserConfirmationEmailHtml,
  buildUserConfirmationEmailText,
};
