
interface RecoveryOTPTemplateData {
  otp: string;
  purpose: "recovery_email_verification" | "password_reset";
}

export function buildRecoveryOTPEmail(
  data: RecoveryOTPTemplateData
) {
  const isPasswordReset = data.purpose === "password_reset";

  const heading = isPasswordReset
    ? "Password Reset Verification"
    : "Verify Your Recovery Email";

  const message = isPasswordReset
    ? "Use the following OTP to reset your S-DevWorks administrator password."
    : "Use the following OTP to verify your recovery email address.";

  return {
    subject: isPasswordReset
      ? "S-DevWorks Password Reset OTP"
      : "Verify Your S-DevWorks Recovery Email",

    text: `
${heading}

${message}

Your OTP: ${data.otp}

This OTP expires in 10 minutes.

If you did not request this verification, you can ignore this email.

S-DevWorks Security Team
    `.trim(),

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 520px;
        margin: 20px auto;
        padding: 30px;
        background: #171717;
        color: #F3EFE6;
        border-radius: 12px;
      ">
        <h2 style="color: #D6BD8B;">S-DevWorks</h2>
        <h3>${heading}</h3>

        <p style="color: #d0ccc4; line-height: 1.6;">
          ${message}
        </p>

        <div style="
          margin: 25px 0;
          padding: 20px;
          text-align: center;
          background: #242424;
          border: 1px solid #9B7942;
          border-radius: 8px;
        ">
          <div style="
            font-size: 30px;
            font-weight: bold;
            letter-spacing: 8px;
            color: #D6BD8B;
          ">
            ${data.otp}
          </div>
        </div>

        <p style="color: #d0ccc4;">
          This OTP expires in <strong>10 minutes</strong>.
        </p>

        <p style="color: #999; font-size: 13px; line-height: 1.6;">
          If you did not request this verification,
          you can safely ignore this email.
        </p>

        <hr style="border: 0; border-top: 1px solid #444;">

        <p style="color: #9B7942; font-size: 12px;">
          S-DevWorks Security Team
        </p>
      </div>
    `,
  };
}
