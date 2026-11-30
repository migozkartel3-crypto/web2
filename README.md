# Blessed Generation Charity – website files

This folder is the complete website. It has TWO views:

* **Normal view (visitors):** your web address, for example `https://yourdomain.org/`
* **Admin view (you only):** the same address with `?admin` added, for example `https://yourdomain.org/?admin`.
  It asks for a secret GitHub access token. Without that token nobody can change the website.

## What is in this folder
| File / folder | What it is |
|---|---|
| `index.html` | The whole public website (all pages, English and Kiswahili) |
| `admin.js` | The admin tools. Only loaded when someone opens `?admin` |
| `config.js` | Your GitHub username and repository name (not secret) |
| `images/` | All the photos, your logo, icons and the share picture |
| `robots.txt`, `sitemap.xml` | Help Google find the site |
| `favicon.ico`, `site.webmanifest` | The small icon in the browser tab |
| `404.html` | The "page not found" page |
| `.nojekyll` | Tells GitHub to publish the files exactly as they are |

## Put it online with GitHub Pages (free)
1. On github.com click **+ → New repository**. Name it, for example, `bgcharity-website`. Choose **Public**. Create it.
2. Open the new repository and click **Add file → Upload files**. Drag in everything from this folder (the files AND the `images` folder, not the zip file itself). Click **Commit changes**.
3. Open `config.js` in the repository, click the pencil, replace `YOUR-GITHUB-USERNAME` and `YOUR-REPO-NAME` with your own, and commit.
4. Go to **Settings → Pages**. Under "Build and deployment" choose **Deploy from a branch**, pick **main** and **/ (root)**, then Save. After a minute or two GitHub shows your website address (it looks like `https://USERNAME.github.io/REPO/`).

## Make a secret token for the admin view
1. On GitHub click your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Give it a name, set an expiry (for example 90 days), choose **Only select repositories** and pick your website repository.
3. Under **Repository permissions** set **Contents** to **Read and write**. Generate the token and copy it (GitHub shows it only once).
4. Open `https://YOUR-ADDRESS/?admin`, paste the token and press **Sign in**.
5. Use **Settings** (phone numbers, email, Facebook, YouTube, payment details) and **Edit page** (text, photos, blog posts). Press **Save & publish**. The change shows on the live site after 1–2 minutes.

**Keep the token secret.** Never send it to anyone or put it in the website. If it is lost or leaked, delete it in GitHub (Settings → Developer settings) and make a new one. Use **Sign out** on shared computers. GitHub keeps a history of every change, so a mistake can be undone.

## Your own web address and Google
1. Buy a domain (for Kenyan non-profits `.or.ke` through a KeNIC-accredited registrar, or a `.org`).
2. In the repository **Settings → Pages → Custom domain**, type the domain and follow the DNS instructions GitHub shows. Then tick **Enforce HTTPS**.
3. Send your final web address to whoever maintains this package, so the search tags (`canonical`, `sitemap.xml`, `robots.txt`, the structured data in `index.html`) are updated. They currently say `https://YOUR-DOMAIN`.
4. Create a free **Google Search Console** account, add your site, verify it, and submit `https://YOUR-DOMAIN/sitemap.xml`. Then use "URL inspection → Request indexing" for the home page.
5. Optional: add a Google Business Profile for your charity in Migori.

Search results can take days or weeks to appear and no one can promise a ranking.

## Good to know
* The site is one address with sections reached from the menu, so Google mainly lists the home page.
* Photos you add in the admin view are saved as files in `images/`.
* Contact buttons (WhatsApp, Gmail, email app) open the visitor's own apps. Messages are not stored on a server.
* The admin view only works from a normal website address (https). It cannot work from a file on your computer.
* GitHub's menu names change from time to time. If a step looks different, search GitHub's help for "GitHub Pages" or "fine-grained personal access token".
