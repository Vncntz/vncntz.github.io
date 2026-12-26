# Paul Vincent Inocencio, portfolio

React, Vite, TypeScript, Tailwind CSS and Motion. Every push to `main` builds the site and publishes it to GitHub Pages.

## Publishing

The site is at <https://vncntz.github.io>. Pushing to `main` updates it in about a minute.

**Settings > Pages > Source** must be **GitHub Actions**. GitHub sets it to "Deploy from a branch" on a new
`username.github.io` repository, which publishes the source files as they are, and the page is blank.
If that happens, change the setting, then open **Actions > Deploy to GitHub Pages** and press **Run workflow**.

## Add a project video

1. Export an `.mp4` (H.264 video, AAC audio). 15 to 90 seconds at 1080p and under 20 MB loads quickly. To shrink one:

   ```sh
   ffmpeg -i input.mov -vf "scale=1920:-2" -c:v libx264 -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart bathala.mp4
   ```

2. Put it in `public/videos/`, for example `public/videos/bathala.mp4`.
3. In [`src/data/projects.ts`](src/data/projects.ts), set `videoUrl: '/videos/bathala.mp4'` on that project.
4. Commit and push.

The card then plays the video silently on hover (or when it is on screen, on a phone), and a click opens it with sound.
For a long video, also add a short `clipUrl` (see below), so the card does not have to load all of it.
`videoUrl` also takes a YouTube or Vimeo link, which is the better choice for anything long. Those open in the pop-up
but have no hover preview, so add a `thumbnailUrl` too.

GitHub refuses files over 100 MB, the website upload stops at 25 MB, and a Pages site can be 1 GB in total.

## Add a project screenshot or clip

Put a 16:9 image in `public/screenshots/` and list it under `screenshots` for that project in
[`src/data/projects.ts`](src/data/projects.ts). The first one is the card's picture, and all of them show when the card
is opened. This site is public, so only use screens with made-up data.

A short silent clip goes in `public/clips/` and is set as `clipUrl`. The card plays it on hover, over the
thumbnail or the first screenshot.

## Change the words

| What | File |
|---|---|
| Name, headline, intro, email, links | `src/data/profile.ts` |
| Jobs and certifications | `src/data/experience.ts` |
| Company badges | `badges` on each job in `src/data/experience.ts`, with the logo in `public/logos/` |
| AI workflow stages | `src/data/workflow.ts` |
| Skills in "How I ship" | `src/data/shipping.ts`, in groups of up to 9 |
| What you offer, what the four examples show, and the film under them | `src/data/offers.ts` |
| Answers in the "Ask me" chat | `src/data/answers.ts`. `asks` holds the words a visitor may use. Jobs, skills, projects and certificates are added from the files above |
| Certificate pictures | `public/certificates/` |
| Projects | `src/data/projects.ts` |
| Community events and photos | `src/data/community.ts`, with the photos in `public/community/` |
| Colours | the top of `src/index.css` |

Visits are counted by Cloudflare Web Analytics, without cookies. The code is at the end of `index.html`, and the numbers are
in the Cloudflare dashboard under Web Analytics.

The visual rules are in [`docs/design.md`](docs/design.md).

## Run it on your computer

Needs Node 22.18 or newer.

```sh
npm install
npm run dev      # live preview at http://localhost:5173
npm run build    # type check and production build
npm test         # checks how video and image paths are read
```
