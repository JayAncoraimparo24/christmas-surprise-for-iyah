# Christmas Surprise for Iyah 🎄

A small, static Christmas and New Year greeting site (HTML, CSS, vanilla JS). No backend, no build step, no secrets.

## Run locally

Open `index.html` in a browser, or serve the folder:

```powershell
python -m http.server 8080
```

Then visit http://localhost:8080. Fonts and Lucide icons load from the web, so you need internet access.

## Optional assets (the site works without them)

| File | What happens if missing |
| --- | --- |
| `assets/images/iyah-photo.jpg` | A Christmas tree illustration is shown in the Polaroid frame. Any aspect ratio works. |
| `assets/music/christmas-instrumental.mp3` | The music buttons show a short message. Use music you have the right to use. |

The music is off by default and never autoplays. The message text lives in `index.html` (`#scene-letter`).

## Deploy

**GitHub Pages**
1. Push this folder to a GitHub repository.
2. Go to Settings → Pages. Set Source to "Deploy from a branch", choose `main` and `/ (root)`, then Save.
3. Your URL is `https://<username>.github.io/<repo>/`.

**Cloudflare Pages**
1. Go to Workers & Pages → Create → Pages → Connect to Git (or "Upload assets" and drag in the folder).
2. Leave the build command empty and set the output directory to `/`.
3. Your URL is `https://<project>.pages.dev`.

All asset paths are relative, so both hosts work with no extra setup.
