# HealthLens: how to make the site live

Your live address: https://healthlens-v2.vercel.app
Your GitHub repo: https://github.com/VinayD-V10/healthlens

Vercel copies the site from your GitHub repo. When you update GitHub, Vercel publishes the new version by itself.

You need a computer and about 10 minutes.

## Step 1: Unzip the file

1. Download `healthlens-v2.zip` to your computer.
2. Right-click it and choose **Extract All**.
3. Find the folder named `healthlens-v2` that has `package.json`, `vercel.json`, `api` and `src` directly inside it. Windows may put it inside another folder with the same name.

## Step 2: Upload it to GitHub

1. Open https://github.com/VinayD-V10/healthlens and sign in to the account that owns it.
2. Stay on the first page of the repo. Do not open the `healthlens-v2` folder there.
3. Choose **Add file**, then **Upload files**.
4. Drag the whole `healthlens-v2` folder from Step 1 onto the page. Drag the folder, not the zip file and not the files one by one.
5. Wait until every file has loaded. File names should start with `healthlens-v2/`.
6. Under **Commit changes**, type `Smart search and 255 conditions`.
7. Keep **Commit directly to the main branch** selected and press **Commit changes**.

Files with the same name are replaced. Do not delete the repo.

## Step 3: Wait for Vercel

1. Open https://vercel.com and sign in.
2. Open the project `healthlens-v2`, then **Deployments**.
3. The newest one should have the message from Step 2. Wait until it says **Ready**. This usually takes a minute or two.

## Step 4: Check the live site

Open https://healthlens-v2.vercel.app. If you still see the old site, refresh the page twice.

- [ ] The home page says "Clear guides to 255 conditions"
- [ ] Searching `sneezing` shows Hay Fever and Common Cold
- [ ] Searching `chest pain` shows a red "This could be an emergency" box
- [ ] https://healthlens-v2.vercel.app/emergency opens the first-aid steps
- [ ] After one visit, the site still opens with the internet turned off

**If all five work, your site is live.**

## Step 5 (optional): Turn on AI search

Search already understands sentences, typos and Hinglish without this step.

1. Create a key at https://aistudio.google.com/apikey
2. In Vercel, open `healthlens-v2`, then **Settings**, then **Environment Variables**.
3. Add the name `GEMINI_API_KEY`, paste the key as the value, select **Production** and save.
4. Go to **Deployments**, open the menu on the newest one and choose **Redeploy**.
5. Check https://healthlens-v2.vercel.app/api/ai. It should show `{"enabled":true}`.

Keep the key secret. Never put it in GitHub or in a chat. What people type will be sent to Google, so tell your visitors. Google may charge for heavy use, so check your limits there.

## If something goes wrong

| What you see | What to do |
|---|---|
| No new deployment in Vercel | In Vercel, open Settings, then Git. Check that `VinayD-V10/healthlens` is connected and the production branch is `main`. |
| Deployment says **Error** | Open it and read the last lines of the build log. In Settings, check that **Root Directory** is `healthlens-v2`. |
| "No package.json found" | The folder went to the wrong place. GitHub should show `healthlens-v2/package.json`, not `healthlens-v2/healthlens-v2/package.json`. |
| Refreshing a page shows 404 | Check that `healthlens-v2/vercel.json` is in GitHub. |
| Home page says the library could not be loaded | The old version is still live. Repeat Step 3, then refresh twice. |
| `/api/ai` shows `{"enabled":false}` | The key is missing or you have not redeployed. Repeat Step 5. |
| The new version is broken | In Vercel, open Deployments, find the older one and choose **Instant Rollback**. |

## Step 6: Turn on login, saved guides, the contact form and the admin page

These need a database. Vercel can add a free one, and you never have to copy a password.

1. In Vercel, open `healthlens-v2`, then **Storage**, then **Create Database**.
2. Choose **Neon** (Postgres), the **Singapore** region and the **Free** plan.
3. Connect it to the project `healthlens-v2`. If it asks for a name prefix, leave it empty or use `HEALTHLENS`.
4. Go to **Deployments**, open the menu on the newest one and choose **Redeploy**.
5. Open https://healthlens-v2.vercel.app/api/health. It should show `"ok":true`.
6. On the website, choose **Sign in** and create your own account.
7. To become admin: in Vercel, open **Settings**, then **Environment Variables**. Add `ADMIN_EMAIL` with the email you signed up with, then redeploy.

Until you do this, search, guides and first aid still work.

## Before you share it widely

- Ask a qualified doctor to review the disease guides and first-aid steps. No doctor has checked them yet.
- Do not advertise the site as a replacement for a doctor. In an emergency, people should call 112 or 108 first.

## Run it on your own computer (optional)

1. Install Node.js 22 or newer from https://nodejs.org
2. Open a terminal in the `healthlens-v2` folder.
3. Run `npm install`, then `npm run build`, then `npm start`.
4. Open http://localhost:3000. Login works here too, because the server is running.
