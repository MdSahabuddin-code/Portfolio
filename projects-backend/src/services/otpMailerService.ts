import mongoose from "mongoose";
import nodemailer from "nodemailer";

interface SenderConfig {
  provider: string;
  email: string;
  appPassword: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
}

interface SendAdminOtpPayload {
  otpCode: string;
  adminName: string;
  adminEmail: string;
  ipAddress: string | null;
  expiresAt: Date;
  expiresInSeconds: number;
}

function escapeHtml(str: string = ""): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateIst(date: Date): string {
  return date.toLocaleString("en-IN", {
    dateStyle: "full",
    timeStyle: "medium",
    timeZone: "Asia/Kolkata",
  });
}

function buildWordmark(fontSize: number = 22): string {
  return `<span style="font-family:Georgia,'Times New Roman',serif;font-size:${fontSize}px;font-weight:700;letter-spacing:0.4px;line-height:1.1;"><span style="color:#D6BD8B;">S</span><span style="color:#4B8DF8;">-Dev</span><span style="color:#D6BD8B;">Works</span></span>`;
}

function buildBrandLogo(compact: boolean = false): string {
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

export async function resolveSenderAndTarget(): Promise<{
  sender: SenderConfig;
  targetEmail: string;
}> {
  // 1. Check sibling sdevworks_contact DB first so Sender Email updates in Admin UI apply automatically.
  let dbSender: Partial<SenderConfig> | null = null;
  try {
    const contactDbName = process.env.CONTACT_DB_NAME || "sdevworks_contact";
    const contactDb = mongoose.connection.useDb(contactDbName, { useCache: true });
    const doc = await contactDb.collection("emailsendersettings").findOne({});
    if (doc && doc.email && doc.appPassword) {
      dbSender = {
        provider: String(doc.provider || "gmail"),
        email: String(doc.email).trim(),
        appPassword: String(doc.appPassword),
        smtpHost: doc.smtpHost ? String(doc.smtpHost) : undefined,
        smtpPort: doc.smtpPort ? Number(doc.smtpPort) : undefined,
        smtpSecure: doc.smtpSecure !== false,
      };
    }
  } catch {
    // Fallback to environment variables below if sibling DB isn't populated.
  }

  const envEmail = (process.env.GMAIL_USER || process.env.SMTP_USER || "").trim();
  const envPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || "";

  const sender: SenderConfig | null =
    dbSender && dbSender.email && dbSender.appPassword
      ? {
          provider: dbSender.provider || "gmail",
          email: dbSender.email,
          appPassword: dbSender.appPassword,
          smtpHost: dbSender.smtpHost,
          smtpPort: dbSender.smtpPort,
          smtpSecure: dbSender.smtpSecure,
        }
      : envEmail && envPass
        ? {
            provider: process.env.SMTP_HOST ? "custom" : "gmail",
            email: envEmail,
            appPassword: envPass,
            smtpHost: process.env.SMTP_HOST,
            smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
            smtpSecure: process.env.SMTP_SECURE !== "false",
          }
        : null;

  if (!sender) {
    throw new Error(
      "OTP email sender is not configured yet (Admin > Email > Sender Email or GMAIL_USER / GMAIL_APP_PASSWORD)."
    );
  }

  const configuredTarget = (process.env.ADMIN_OTP_EMAIL || "").trim();
  const targetEmail = configuredTarget || sender.email;

  return { sender, targetEmail };
}

function buildTransporter(sender: SenderConfig) {
  const allowSelfSigned =
    process.env.SMTP_ALLOW_SELF_SIGNED_CERT === "true" ||
    process.env.NODE_ENV !== "production";

  const tlsOptions = allowSelfSigned
    ? { tls: { rejectUnauthorized: false } }
    : {};

  const timeouts = {
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  };

  if (sender.provider === "custom" && sender.smtpHost) {
    return nodemailer.createTransport({
      host: sender.smtpHost,
      port: sender.smtpPort || 465,
      secure: sender.smtpSecure !== false,
      auth: { user: sender.email, pass: sender.appPassword },
      ...timeouts,
      ...tlsOptions,
    });
  }

  return nodemailer.createTransport({
    service: sender.provider || "gmail",
    auth: { user: sender.email, pass: sender.appPassword },
    ...timeouts,
    ...tlsOptions,
  });
}

export function buildAdminOtpEmailHtml({
  otpCode,
  adminName,
  adminEmail,
  ipAddress,
  expiresAt,
  expiresInSeconds,
  senderEmail,
}: SendAdminOtpPayload & { senderEmail: string }): string {
  const digits = String(otpCode).split("");
  const digitBoxes = digits
    .map(
      (digit) =>
        `<td class="sdw-otp-cell" style="padding:0 4px;"><div class="sdw-otp-box" style="width:44px;height:52px;line-height:52px;border-radius:10px;border:1.5px solid #D6BD8B;background:#1A1916;color:#F6F2E8;font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:700;text-align:center;">${escapeHtml(digit)}</div></td>`
    )
    .join("");

  const expiryText = `${Math.floor(expiresInSeconds / 60)} minutes (${expiresInSeconds} seconds)`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Admin Login OTP (${escapeHtml(otpCode)}) - S-DevWorks</title>
  <style>
    @keyframes sdwPulse {
      0%, 100% { opacity: 0.5; transform: scale(0.92); }
      50% { opacity: 1; transform: scale(1.08); }
    }
    .sdw-dot { animation: sdwPulse 2s ease-in-out infinite; }
    @media only screen and (max-width: 600px) {
      .sdw-outer { padding: 14px 8px !important; }
      .sdw-pad { padding: 22px 16px !important; }
      .sdw-hero { font-size: 22px !important; }
      .sdw-stack { display: block !important; width: 100% !important; text-align: left !important; padding-top: 10px !important; }
      .sdw-otp-cell { padding: 0 2px !important; }
      .sdw-otp-box { width: 38px !important; height: 46px !important; line-height: 46px !important; font-size: 20px !important; }
    }
    @media only screen and (min-width: 2200px) {
      .sdw-shell { max-width: 780px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#ede9e0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ede9e0;">
    <tr>
      <td class="sdw-outer" align="center" style="padding:32px 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="sdw-shell" style="width:100%;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #dfd8ca;border-radius:18px;overflow:hidden;box-shadow:0 16px 40px rgba(23,23,23,0.12);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#D6BD8B,#4B8DF8,#D6BD8B);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="sdw-pad" style="padding:28px 32px;background:#171717;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="sdw-stack" valign="middle">${buildBrandLogo()}</td>
                  <td class="sdw-stack" align="right" valign="middle">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(214,189,139,0.14);border:1px solid rgba(214,189,139,0.45);color:#D6BD8B;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;">
                      <span class="sdw-dot" style="color:#4ade80;">&#9679;</span>&nbsp; ADMIN 2FA OTP
                    </span>
                  </td>
                </tr>
              </table>
              <div class="sdw-hero" style="margin-top:22px;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;">Admin Portal Security Verification</div>
              <div style="margin-top:8px;color:#bdb5a7;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.65;">
                Hello <strong style="color:#f3efe6;">${escapeHtml(adminName)}</strong>, enter the 6-digit verification code below to complete your S-DevWorks Admin Portal sign-in.
              </div>
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" align="center" style="padding:30px 32px 22px;background:#fcfaf6;">
              <div style="color:#876531;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.8px;margin-bottom:16px;">YOUR 6-DIGIT VERIFICATION CODE</div>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                <tr>${digitBoxes}</tr>
              </table>
              <div style="margin-top:18px;display:inline-block;padding:6px 14px;border-radius:999px;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;">
                Expires in ${escapeHtml(expiryText)}
              </div>
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:18px 32px 28px;border-top:1px solid #ebe4d8;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:12.5px;color:#5c554b;line-height:1.7;">
                <tr>
                  <td><strong style="color:#25231f;">Admin Account:</strong> ${escapeHtml(adminEmail)}</td>
                </tr>
                <tr>
                  <td><strong style="color:#25231f;">Valid Until (IST):</strong> ${escapeHtml(formatDateIst(expiresAt))}</td>
                </tr>
                <tr>
                  <td><strong style="color:#25231f;">Origin IP:</strong> ${escapeHtml(ipAddress || "Local / Unknown")}</td>
                </tr>
              </table>
              <div style="margin-top:14px;padding:12px 14px;border-radius:10px;background:#f4efe5;color:#5c554b;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;">
                Do not share this one-time password with anyone. If you did not attempt to sign in, rotate your admin password immediately.
              </div>
            </td>
          </tr>

          <tr>
            <td class="sdw-pad" style="padding:24px 32px;background:#151412;border-top:1px solid #2b2924;">
              ${buildBrandLogo(true)}
              <div style="margin-top:14px;border-left:3px solid #D6BD8B;padding-left:12px;color:#b8b1a4;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.65;">
                <strong style="color:#f3efe6;">MD. Sahabuddin</strong> &amp; <strong style="color:#f3efe6;">Debjit Das</strong> (Co-Founders)<br />
                Email: <a href="mailto:${escapeHtml(senderEmail)}" style="color:#D6BD8B;text-decoration:none;">${escapeHtml(senderEmail)}</a> &middot; Kolkata, West Bengal, India
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildAdminOtpEmailText({
  otpCode,
  adminName,
  adminEmail,
  ipAddress,
  expiresAt,
  expiresInSeconds,
}: SendAdminOtpPayload): string {
  return [
    "S-DevWorks Admin Portal - Two-Factor Verification OTP",
    "======================================================",
    `Hello ${adminName},`,
    "",
    `Your 6-digit verification code is: ${otpCode}`,
    `Valid for: ${expiresInSeconds} seconds (3 minutes)`,
    `Expires at (IST): ${formatDateIst(expiresAt)}`,
    `Admin Account: ${adminEmail}`,
    `Origin IP: ${ipAddress || "Unknown"}`,
    "",
    "Do not share this code with anyone.",
    "",
    "S-DevWorks Digital Studio | MD. Sahabuddin & Debjit Das",
  ].join("\n");
}

export async function sendAdminOtpEmail(
  payload: SendAdminOtpPayload
): Promise<{ sentToEmail: string }> {
  const { sender, targetEmail } = await resolveSenderAndTarget();
  const transporter = buildTransporter(sender);

  const info = await transporter.sendMail({
    from: `"S-DevWorks Security" <${sender.email}>`,
    to: targetEmail,
    subject: `Admin Login OTP: ${payload.otpCode} - S-DevWorks`,
    text: buildAdminOtpEmailText(payload),
    html: buildAdminOtpEmailHtml({ ...payload, senderEmail: sender.email }),
  });

  if (!info.accepted || info.accepted.length === 0) {
    throw new Error("SMTP server did not accept the Admin OTP email.");
  }

  return { sentToEmail: targetEmail };
}
