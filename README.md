# Red Heart Date

An interactive romantic invitation website in Dari/Persian.

## Run locally

Install Node.js 20 or newer, then run:

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5173/>.

## Deploy free with GitHub Pages

1. Create a new **public** repository on GitHub.
2. Push this project to its `main` branch.
3. Open **Settings → Pages** in the GitHub repository.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Open the **Actions** tab and wait for “Deploy to GitHub Pages” to finish.

Your site will be available at:

```text
https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
```

Only the files inside `public/` are published.

## View submitted answers

The website saves accepted and declined invitations to Supabase. Open:

**Supabase Dashboard → Table Editor → `date_responses`**

The browser is allowed to insert responses but cannot read existing responses.
Database setup SQL is available in `supabase/setup.sql`.
