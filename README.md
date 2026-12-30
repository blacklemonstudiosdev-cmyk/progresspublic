# BlackLemon Studios: Progress (customer site)

Static site, no build step. Content lives in this repo:

- `data.json`: products, percentages, accent colours, fonts, updates
- `images/`: uploaded gallery images

You don't edit these by hand. The admin site commits to this repo when you press Publish, and Vercel redeploys automatically on each push.

## Setup
1. Push this folder to its own git repo (default branch `main`) and import it into Vercel (Framework: Other).
2. Add your domain in Vercel, then point DNS at it however you like.
3. Set up the admin site (see its README); it needs write access to this repo.
