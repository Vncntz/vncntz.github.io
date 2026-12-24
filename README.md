# Paul Vincent Inocencio, portfolio

React, Vite, TypeScript, Tailwind CSS and Motion. Every push to `main` builds the site and publishes it to GitHub Pages.

## Put it online

1. Create an empty **public** repository named `vncntz.github.io`. Leave "Add a README" off.
   Any other name also works. The address then becomes `https://vncntz.github.io/<name>/`.
2. In this folder, run:

   ```sh
   git remote add origin https://github.com/Vncntz/vncntz.github.io.git
   git push -u origin main
   ```

3. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Open **Actions > Deploy to GitHub Pages** and press **Run workflow**. The run that started with your push may
   have failed, because Pages was not switched on yet. This one should pass in about a minute.
5. Open <https://vncntz.github.io>. From now on every push to `main` updates it.

## Add a project video

1. Export an `.mp4` (H.264 video, AAC audio). 15 to 30 seconds at 1080p and under 15 MB loads quickly. To shrink one:

   ```sh
   ffmpeg -i input.mov -vf "scale=1920:-2" -c:v libx264 -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart bathala.mp4
   ```

2. Put it in `public/videos/`, for example `public/videos/bathala.mp4`.
3. In [`src/data/projects.ts`](src/data/projects.ts), set `videoUrl: '/videos/bathala.mp4'` on that project.
4. Commit and push.

The card then plays the video silently on hover (or when it is on screen, on a phone), and a click opens it with sound.
`videoUrl` also takes a YouTube or Vimeo link, which is the better choice for anything long. Those open in the pop-up
but have no hover preview, so add a `thumbnailUrl` too.

GitHub refuses files over 100 MB, the website upload stops at 25 MB, and a Pages site can be 1 GB in total.

## Change the words

| What | File |
|---|---|
| Name, headline, intro, email, links | `src/data/profile.ts` |
| Jobs and certifications | `src/data/experience.ts` |
| AI workflow stages | `src/data/workflow.ts` |
| Projects | `src/data/projects.ts` |
| Colours | the top of `src/index.css` |

The visual rules are in [`docs/design.md`](docs/design.md).

## Run it on your computer

Needs Node 22.18 or newer.

```sh
npm install
npm run dev      # live preview at http://localhost:5173
npm run build    # type check and production build
npm test         # checks how video and image paths are read
```
