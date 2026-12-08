
// const nodemailer = require("nodemailer");

// const sendEmail = async (to, subject, message) => {
//   try {
//     const emailUser = process.env.EMAIL_USER;
//     const emailPassword = process.env.EMAIL_APP_PASSWORD;

//     if (!emailUser || !emailPassword) {
//       throw new Error(
//         "EMAIL_USER or EMAIL_APP_PASSWORD is missing from environment variables."
//       );
//     }

//     const transporter = nodemailer.createTransport({
//       host: "smtp.gmail.com",
//       port: 587,
//       secure: false,
//       auth: {
//         user: emailUser.trim(),
//         pass: emailPassword.replace(/\s/g, ""),
//       },
//       connectionTimeout: 15000,
//       greetingTimeout: 15000,
//       socketTimeout: 20000,
//     });

//     // Verify Gmail SMTP connection and credentials
//     await transporter.verify();

//     console.log("Gmail SMTP authentication successful.");

//     await transporter.sendMail({
//       from: `"School Management System" <${emailUser.trim()}>`,
//       to,
//       subject,
//       text: message,
//       html: `
//         <div style="font-family: Arial, sans-serif; padding: 20px;">
//           <h2>School Management System</h2>
//           <p>${message}</p>
//           <p style="color: #777;">
//             If you did not request this code, please ignore this email.
//           </p>
//         </div>
//       `,
//     });

//     console.log("Email sent successfully to:", to);
//     return true;
//   } catch (error) {
//     console.error("Email sending failed:", {
//       message: error.message,
//       code: error.code,
//       responseCode: error.responseCode,
//       command: error.command,
//     });

//     throw new Error("Unable to send verification email.");
//   }
// };

// module.exports = sendEmail;


const nodemailer = require("nodemailer");
const { Resend } = require("resend");

const sendEmail = async (to, subject, message) => {
  try {

    // GOOGLE APPS SCRIPT EMAIL PROVIDER
    if (process.env.EMAIL_PROVIDER === "apps_script") {
      const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
      const secret = process.env.OTP_API_SECRET;

      if (!scriptUrl || !secret) {
        throw new Error("Google Apps Script configuration is missing.");
      }

      const result = await fetch(scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          secret,
          to,
          subject,
          message,
        }),
      });

      const data = await result.json();

      if (!result.ok || !data.success) {
        console.error("Google Apps Script error:", data);
        throw new Error(data.message || "Google email sending failed.");
      }

      console.log("Google Apps Script email sent successfully to:", to);
      return true;
    }

    // ==================================
    // RENDER: RESEND EMAIL API
    // ==================================
    if (process.env.EMAIL_PROVIDER === "resend") {
      if (!process.env.RESEND_API_KEY) {
        throw new Error("RESEND_API_KEY is missing.");
      }

      const resend = new Resend(process.env.RESEND_API_KEY);

      const { data, error } = await resend.emails.send({
        from: "School Management System <onboarding@resend.dev>",
        to: [to],
        subject,
        text: message,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>School Management System</h2>
            <p>${message}</p>
            <p style="color: #777;">
              If you did not request this code, please ignore this email.
            </p>
          </div>
        `,
      });

      if (error) {
  console.error("RESEND ERROR DETAILS:", {
    name: error.name,
    message: error.message,
    statusCode: error.statusCode,
  });

  throw new Error(error.message);
}

      console.log("Resend email sent successfully:", data?.id);
      return true;
    }

    // ==================================
    // LOCAL: GMAIL SMTP
    // ==================================
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      throw new Error("Gmail credentials are missing.");
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD.replace(/\s/g, ""),
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from: `"School Management System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: message,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>School Management System</h2>
          <p>${message}</p>
          <p style="color: #777;">
            If you did not request this code, please ignore this email.
          </p>
        </div>
      `,
    });

    console.log("Gmail email sent successfully to:", to);
    return true;

  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw new Error("Unable to send verification email.");
  }
};

module.exports = sendEmail;
