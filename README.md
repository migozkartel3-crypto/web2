# Blessed Generation Charity website

This website has two views:

- **Public website:** [web2-smoky-alpha.vercel.app](https://web2-smoky-alpha.vercel.app/)
- **Admin sign-in:** [web2-smoky-alpha.vercel.app/admin/](https://web2-smoky-alpha.vercel.app/admin/) (also available at `/?admin`)

The public page is for visitors. The admin page asks for a GitHub token before it allows changes.

## Manage the opening page and photos

1. Open the admin sign-in page and sign in with your GitHub token.
2. Choose **Edit page**.
3. Click the opening-page photo area or any text you want to change. Choose a photo from your device when prompted. The opening page has three slides; add or replace the photo on each slide as needed.
4. Choose **Save & publish**. Vercel automatically publishes the update from the `main` branch.

New photos are saved in the repository's `images/` folder. The first opening slide currently has no photo, so the admin can add one.

## First-time admin setup

Create a **fine-grained personal access token** on GitHub. Restrict it to the `migozkartel3-crypto/web2` repository and grant **Contents: Read and write**. GitHub shows the token only once. Paste it into the admin sign-in page. The admin page stores it in this browser only; use **Sign out** on a shared device. Never send the token to anyone or commit it to the repository. If it is lost or exposed, revoke it in GitHub and create a replacement.

The token is needed because edits are saved as commits to the website repository. GitHub keeps the change history, so earlier content can be restored if needed.

## Website files

| File or folder | Purpose |
|---|---|
| `index.html` | Public website, including English and Kiswahili content |
| `admin.js` | Token-protected admin tools, loaded only for the admin view |
| `admin/index.html` | Short route that opens the admin sign-in view |
| `config.js` | Public GitHub repository coordinates used by the admin tools |
| `images/` | Site photos and image assets |

## Custom domain

Add a custom domain from the Vercel project settings. When the domain is ready, update the canonical URL, sitemap, robots file, and social preview metadata to match it.
