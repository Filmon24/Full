// import { emailTemplates } from "./email-template.js";
// import dayjs from "dayjs";
// import transporter, { accountEmail } from "../config/nodemailer.js";

// export const sendReminderEmail = async ({ to, type, subscription }) => {
//   if (!to || !type) throw new Error("Missing required parameters");

//   const template = emailTemplates.find((t) => t.label === type);

//   if (!template) throw new Error("Invalid email type");

//   const mailInfo = {
//     userName: subscription.user.name,
//     subscriptionName: subscription.name,
//     renewalDate: dayjs(subscription.renewalDate).format("MMM D, YYYY"),
//     planName: subscription.name,
//     price: `${subscription.currency} ${subscription.price} (${subscription.frequency})`,
//     paymentMethod: subscription.paymentMethod,
//   };

//   const message = template.generateBody(mailInfo);
//   const subject = template.generateSubject(mailInfo);

//   const mailOptions = {
//     from: accountEmail,
//     to: to,
//     subject: subject,
//     html: message,
//   };

//   transporter.sendMail(mailOptions, (error, info) => {
//     if (error) return console.log(error, "Error sending email");

//     console.log("Email sent: " + info.response);
//   });
// };

import { emailTemplates } from "./email-template.js";
import dayjs from "dayjs";
import transporter, { accountEmail } from "../config/nodemailer.js";

export const sendReminderEmail = async ({ to, type, subscription }) => {
  if (!to || !type) throw new Error("Missing required parameters");

  const template = emailTemplates.find((t) => t.label === type);

  if (!template) throw new Error(`Invalid email type: "${type}"`);

  const mailInfo = {
    userName: subscription.user.name,
    subscriptionName: subscription.name,
    renewalDate: dayjs(subscription.renewalDate).format("MMM D, YYYY"),
    planName: subscription.plan ?? subscription.name, // FIX: use actual plan field, fallback to name
    price: `${subscription.currency} ${subscription.price} (${subscription.frequency})`,
    paymentMethod: subscription.paymentMethod,
    // FIX: these were missing — template needs them or links render as undefined
    accountSettingsLink: process.env.ACCOUNT_SETTINGS_URL ?? "#",
    supportLink: process.env.SUPPORT_URL ?? "#",
  };

  const message = template.generateBody(mailInfo);
  const subject = template.generateSubject(mailInfo);

  const mailOptions = {
    from: accountEmail,
    to: to,
    subject: subject,
    html: message,
  };

  // FIX: was using callback style — errors were swallowed and the function
  // returned before the email was actually sent, so nothing appeared in logs.
  // Using promise-based sendMail so errors throw properly and we can await it.
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(
      `✅ Reminder email sent to ${to} | Type: "${type}" | Message ID: ${info.messageId}`,
    );
  } catch (error) {
    console.error(
      `❌ Failed to send reminder email to ${to} | Type: "${type}"`,
      error,
    );
    throw error; // re-throw so the workflow step knows it failed
  }
};
