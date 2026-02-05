# Internal Time Log App

This app lets employees submit time logs to the admin as a CSV attachment.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and update the email settings:

```bash
cp .env.example .env
```

3. Start the server:

```bash
npm start
```

Open `http://localhost:3000` to use the form.

## Environment variables

- `ADMIN_EMAIL`: Destination email address for time logs.
- `FROM_EMAIL`: Sender email used by Nodemailer.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`: SMTP configuration used to send email.

## Output

When employees submit the form, the server emails a CSV attachment to the admin and also returns a downloadable CSV copy to the browser.
