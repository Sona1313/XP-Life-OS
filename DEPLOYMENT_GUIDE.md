# Deployment Guide: XP Life OS

This guide provides exact step-by-step instructions to deploy your XP Life OS to the internet for free using Vercel, allowing you to access it from any device.

## Step 1: Verify Supabase Database (Unpause if needed)
Supabase pauses free-tier databases after 1 week of inactivity. If your login isn't working or data isn't loading:
1. Go to [app.supabase.com](https://app.supabase.com) and log in.
2. Select your XP project.
3. If you see a "Project Paused" screen, click **Restore Project**. (This takes 2-3 minutes).
4. Once active, go to **Settings (Gear Icon) > API**.
5. Copy your `Project URL` and `anon public` key. Verify these match the values in your `.env` file (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

## Step 2: Push Your Code to GitHub
Vercel deploys your code directly from a GitHub repository.
1. Go to [github.com](https://github.com) and create a new **Private** repository named `xp-life-os`.
2. Open a terminal in your project folder (`/Users/Sonakshi/Desktop/Projects/XP`) and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for production"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/xp-life-os.git
   git push -u origin main
   ```
*(Replace `YOUR_GITHUB_USERNAME` with your actual username).*

**Troubleshooting GitHub Authentication (`git push`):**
GitHub no longer accepts account passwords for command-line access. You need to use a **Personal Access Token (PAT)**:
1. Go to [GitHub Settings > Developer Settings > Personal access tokens > Tokens (classic)](https://github.com/settings/tokens).
2. Click **Generate new token (classic)**.
3. Give it a note (e.g., "MacBook terminal"), set expiration to "No expiration", and check the `repo` scope (full control of private repositories).
4. Click **Generate token** and **copy the token** (it starts with `ghp_`).
5. In your terminal, when you run `git push -u origin main`, enter your GitHub username. When prompted for the password, paste the **Personal Access Token** instead of your actual password.

## Note on GitHub Pages (`github.io`)
While GitHub Pages is free, it **only supports static websites** (HTML/CSS/Basic JS). Your XP Life OS is a complex web application that uses **Next.js Server Actions** and **API Routes** to securely talk to Supabase and Google Calendar. These require a Node.js backend server to run. Therefore, the app cannot be deployed to GitHub Pages. Vercel is highly recommended because it provides this necessary server environment for free.

## Step 3: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign up/log in with your GitHub account.
2. Click **Add New... > Project**.
3. Import the `xp-life-os` repository you just created.
4. Leave the framework preset as **Next.js**.
5. Open the **Environment Variables** section and add **ALL** the variables from your local `.env` file:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
   - `GOOGLE_OAUTH_CLIENT_ID`
   - `GOOGLE_OAUTH_CLIENT_SECRET`
6. Click **Deploy**. Vercel will build your app (takes ~1 minute).
7. Once finished, click **Continue to Dashboard** to see your live URL (e.g., `https://xp-life-os.vercel.app`).

## Step 4: Add Vercel URL to Supabase and Google OAuth
Your authentication needs to know the new live URL to allow logins.

### Supabase:
1. Go to Supabase Dashboard > Authentication > URL Configuration.
2. Under **Site URL**, add your new Vercel URL (e.g., `https://xp-life-os.vercel.app`).
3. Under **Redirect URLs**, add `https://xp-life-os.vercel.app/auth/callback` and `https://xp-life-os.vercel.app/**`.

### Google Cloud Console (Calendar Sync):
1. Go to [console.cloud.google.com](https://console.cloud.google.com/).
2. Navigate to **APIs & Services > Credentials**.
3. Edit your OAuth 2.0 Client ID.
4. Under **Authorized JavaScript origins**, add your Vercel URL (`https://xp-life-os.vercel.app`).
5. Under **Authorized redirect URIs**, add `https://xp-life-os.vercel.app/auth/callback`.
6. Save.

## You're Done! 🎉
You can now open your Vercel URL on your phone or any computer, log in via Google, and start using XP Life OS!
