# Chandra Shekar S N · Portfolio

Live at **https://cs9813.github.io**

## How to update your website

All your text and projects live in **one file: `content.js`**. You never need to touch the design files.

### Edit text (About, Experience, Contact, tools, brands)
1. Open `content.js` on github.com.
2. Click the ✏️ pencil (Edit this file).
3. Change the words between the quotes `'...'`.
4. Click **Commit changes**. The site updates in about a minute.

### Add a new project video
1. In `content.js`, find `projects:`.
2. Copy one whole `{ ... },` block and paste it below.
3. Change `title`, `filter` (Ads · Corporate · Podcasts · After movies · Personal), `tag`, `role`
   and the YouTube id in `videos: [{ yt: 'XXXXXXXXXXX' }]`
   (the id is the part after `youtu.be/` in your link, before any `?`).
4. Commit changes.

Without a `data` file, the project shows an illustrative timeline. To get its **real cuts**, ask Claude to analyse the video file. It will give you a new file for the `data` folder.

### Video-only projects
Set `mode: 'lead'` (shows "Post-production lead") or `mode: 'render'` (3D) to play the video without a timeline.

### Replace your avatar, CV or a cover
- **Avatar:** upload `avatar.png`, then in `content.js` set `avatar: 'avatar.png'`.
- **CV:** upload a new `cv.pdf` with the same name.
- **Cover image:** upload `covers/<name>.jpg` and set `cover: '<name>'` on the project.

Use **Add file → Upload files** on github.com; uploading a file with the same name replaces it.

## Files
| File | What it is |
|---|---|
| `index.html` | Page layout and design |
| `app.js` | Animations, interactions and the project player |
| `content.js` | **All your content: edit this one** |
| `data/*.json` | Real-cut timelines detected from your videos |
| `covers/*.jpg` | Project card images |
| `cv.pdf` | Your CV (Download CV button) |
| `favicon.svg`, `og.png` | Browser tab icon and link-preview image |
