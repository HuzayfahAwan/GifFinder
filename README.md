# GifFinder

A GIF search app powered by the [Giphy API](https://developers.giphy.com/). Search for anything and browse results in a responsive grid.

![GifFinder preview](https://i.imgur.com/placeholder.png)

## Features

- **Search** — find GIFs by keyword, press Enter or click Search
- **Trending** — popular GIFs load automatically on startup
- **Quick Tags** — one-click searches for Funny, Cats, Dogs, Dance, Reaction, Anime, Sports, and Gaming
- **Search History** — your last 8 searches appear as clickable chips (with × to remove)
- **12-GIF grid** — see a full page of results at once, with Load More pagination (up to 100)
- **Lightbox** — click any GIF to expand it; navigate with ← / → arrow keys, close with Esc
- **Hover Actions** — hover a card to favorite it, copy its link, or open it on Giphy
- **Favorites Tab** — saved GIFs persist across sessions via `localStorage`
- **Dark Mode** — toggle in the top-right corner; preference is saved between visits
- **Toast Notifications** — feedback for copy, favorite, and error events

## Tech Stack

- HTML5 / CSS3 / Vanilla JavaScript (ES2020)
- [Bulma](https://bulma.io/) CSS framework
- [Font Awesome](https://fontawesome.com/) icons
- [Giphy Search API](https://developers.giphy.com/docs/api/endpoint#search)

## Getting Started

The app is a static site — no build step required.

**Run locally:**
```bash
# Any static file server works, e.g.:
npx serve .
# or open index.html directly in your browser
```

**Deploy on Replit:**
The repo includes a `.replit` config. Import it into Replit and click **Run**.

## Project Structure

```
GifFinder/
├── index.html   # App markup and structure
├── script.js    # All app logic (search, favorites, lightbox, dark mode)
├── style.css    # Styles, CSS variables for theming, animations
└── .replit      # Replit deployment config
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Enter` | Submit search |
| `←` / `→` | Navigate lightbox |
| `Esc` | Close lightbox |
