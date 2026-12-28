
async function testSMTP() {
  await import("dotenv/config");
  const { default: nodemailer } = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.verify();
    console.log("SMTP connection successful!");
    
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.CONTACT_NOTIFICATION_EMAIL,
      subject: "GlobalTech SMTP Test",
      text: "Your GlobalTech SMTP email configuration is working!",
    });

    console.log("Test email sent:", info.messageId);
  } catch (error) {
    console.error("SMTP test failed:", error.message);
  }
}

testSMTP();
