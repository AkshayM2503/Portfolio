# Gmail API Setup Guide for Portfolio Contact Form

This guide explains how to configure Google OAuth 2.0 credentials so the `/api/contact` serverless endpoint can send contact form submissions to `25akshay.m@gmail.com` using the Gmail API (`googleapis`).

## 1. Create a Google Cloud Project

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project selector at the top and choose **New Project**.
3. Name the project (e.g., `portfolio-contact-gmail`) and click **Create**.
4. Make sure the new project is selected.

## 2. Enable the Gmail API

1. Go to **APIs & Services > Library**.
2. Search for **Gmail API**.
3. Open **Gmail API** and click **Enable**.

## 3. Configure the OAuth Consent Screen

1. Go to **Google Auth platform** (or **APIs & Services > OAuth consent screen**).
2. Choose **External** user type (unless you use Google Workspace) and click **Create**.
3. Fill in the required app information (App name, User support email `25akshay.m@gmail.com`, Developer contact email `25akshay.m@gmail.com`).
4. Under **Scopes** / **Data Access**, add only the minimum required scope:
   - `https://www.googleapis.com/auth/gmail.send`
5. Save your changes.

> **Important OAuth Publishing Status Note:**
> - While your OAuth app is in **Testing** mode, only accounts listed under **Test users** (add `25akshay.m@gmail.com`) can authorize it, **and Google expires refresh tokens after 7 days**.
> - For long-lived production use without 7-day token expiration, set the publishing status to **In production** (note: Google may show an "unverified app" warning during your own one-time authorization for `gmail.send`, which you can proceed past using **Advanced > Go to <app>** since only you are authorizing your own account).

## 4. Create OAuth 2.0 Credentials

1. Go to **APIs & Services > Credentials** (or **Google Auth platform > Clients**).
2. Click **Create Credentials > OAuth client ID**.
3. Select **Web application**.
4. Under **Authorized redirect URIs**, add:
   - `https://developers.google.com/oauthplayground` (if using OAuth 2.0 Playground to generate your refresh token), or `http://localhost` if using a local script.
5. Click **Create** and securely note your **Client ID** (`GMAIL_CLIENT_ID`) and **Client Secret** (`GMAIL_CLIENT_SECRET`).

## 5. Obtain a Refresh Token (`gmail.send` + Offline Access)

Using Google's OAuth 2.0 Playground (no secrets committed to your repo):

1. Open [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/).
2. Click the gear icon (**OAuth 2.0 configuration**) in the top-right corner:
   - Check **Use your own OAuth credentials**.
   - Enter your **OAuth Client ID** and **OAuth Client secret**.
3. In **Step 1 (Select & authorize APIs)**, enter:
   ```text
   https://www.googleapis.com/auth/gmail.send
   ```
   Click **Authorize APIs** and sign in with `25akshay.m@gmail.com`.
4. In **Step 2 (Exchange authorization code for tokens)**, click **Exchange authorization code for tokens**.
5. Copy the **Refresh token** (`GMAIL_REFRESH_TOKEN`).

> Never create a public endpoint in your app to generate tokens, and never commit secrets or `.env` files to GitHub.

## 6. Configure Environment Variables Locally

1. Copy `.env.example` to `.env` (already ignored by `.gitignore`):
   ```bash
   cp .env.example .env
   ```
2. Fill in your values in `.env`:
   ```env
   GMAIL_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GMAIL_CLIENT_SECRET=your-client-secret
   GMAIL_REFRESH_TOKEN=your-refresh-token
   CONTACT_EMAIL_TO=25akshay.m@gmail.com
   ```
   Do **not** prefix any of these variables with `VITE_`.

## 7. Add Environment Variables to Vercel

1. Open your project in the [Vercel Dashboard](https://vercel.com/dashboard).
2. Go to **Settings > Environment Variables**.
3. Add all four variables (`GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `CONTACT_EMAIL_TO`) for **Production** (and **Preview** if desired).
4. **Redeploy** your Vercel project from **Deployments > Redeploy** so the serverless function picks up the new environment variables.

## 8. Test a Real Contact Form Submission

1. Open your deployed site (or local `npm run dev` with `.env` populated) and scroll to **#contact**.
2. Submit a test message with your Name, Email, Subject, and Message.
3. Confirm the UI shows **Message sent**, the form clears, and the email arrives in `25akshay.m@gmail.com` with the visitor's email set as **Reply-To**.

## Notes & Limitations

- **Rate limiting:** This endpoint does not use a database or fake in-memory rate limiting (which does not persist across serverless cold starts). For production abuse protection beyond same-origin checks and the honeypot field, enable Vercel WAF / Firewall rate limiting or Upstash Redis rate limiting at the edge.
