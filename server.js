const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const requiredEnv = ["ADMIN_EMAIL", "SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "FROM_EMAIL"];

function csvEscape(value) {
  if (value === null || value === undefined) {
    return "";
  }
  const stringValue = String(value);
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

function buildCsv(log) {
  const headers = ["Client Name", "Start Time", "End Time", "Description", "Submitted At"];
  const rows = [
    headers,
    [
      log.clientName,
      log.startTime,
      log.endTime,
      log.description,
      new Date().toISOString()
    ]
  ];

  return rows.map(row => row.map(csvEscape).join(",")).join("\n");
}

function missingEnv() {
  return requiredEnv.filter((key) => !process.env[key]);
}

app.post("/api/timelog", async (req, res) => {
  const missing = missingEnv();
  if (missing.length) {
    return res.status(500).json({
      error: "Server email configuration is incomplete.",
      missing
    });
  }

  const { clientName, startTime, endTime, description } = req.body || {};

  if (!clientName || !startTime || !endTime || !description) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const csvContent = buildCsv({ clientName, startTime, endTime, description });
  const fileName = `timelog-${Date.now()}.csv`;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to: process.env.ADMIN_EMAIL,
      subject: `Time log submission - ${clientName}`,
      text: `A new time log was submitted for ${clientName}.`,
      attachments: [
        {
          filename: fileName,
          content: csvContent,
          contentType: "text/csv"
        }
      ]
    });

    return res.json({
      message: "Time log submitted and emailed successfully.",
      csv: csvContent,
      filename: fileName
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

app.listen(port, () => {
  console.log(`Time log app listening on port ${port}`);
});
