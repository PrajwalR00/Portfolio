# Photography & Videography Portfolio

A minimal, accessible dark-cinema portfolio built with pure HTML, CSS, and JavaScript — no build tools or dependencies required.

## Files

- `index.html` — Semantic layout with Works, Education, Tools & Gear, and Contact sections + accessible Lightbox modal
- `styles.css` — Dark charcoal & warm sand gallery styling, responsive grid, keyboard focus rings, and reduced-motion support
- `portfolio-data.js` — Single configuration file containing your bio, works, education, and gear/tools
- `app.js` — Gallery filtering, lightbox viewer, keyboard navigation, and email copy helper
- `assets/works/` — Drop your own `.jpg`, `.webp`, `.png`, or `.mp4` files here

## Quick Customization

1. Open `portfolio-data.js`.
2. Update `profile` with your name, tagline, location, email, and social URLs.
3. Place your photos and video thumbnails (or `.mp4` reels) inside `assets/works/` and update the `works` array.
   - For local videos, set `videoSrc: "assets/works/your-film.mp4"`.
   - For Vimeo or YouTube videos, set `videoEmbed: "https://player.vimeo.com/video/YOUR_ID"`.
4. Edit `education` and `tools` to match your background and camera/editing setup.
5. Open `index.html` directly in any browser, or deploy the folder to Netlify, Vercel, GitHub Pages, or Cloudflare Pages.
