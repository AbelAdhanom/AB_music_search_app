# 🎵 Abel Music Search Application

A professional, high-performance music search and video streaming application named **Abel Music Search Application**. Built with React, modern CSS design systems, YouTube Data API v3, and complete landscape/portrait mobile responsiveness.

---

## ✨ Features

- 🎧 **Branded Application**: Full branding as **Abel Music Search Application**.
- 🔍 **Real-Time YouTube Music Search**: Fast search with automatic query debouncing, total results counter, and pagination ("Load More").
- 🎸 **Genre & Category Filtering**: Quick genre chips (Pop, Hip-Hop, R&B, Rock, Afrobeats, Electronic, Chill) and popular artist suggestions.
- 📺 **HD Video Modal & Floating Player**: Watch official music videos in a high-definition overlay with theater mode support.
- 🎛️ **Audio Player Bar**: Persistent bottom player featuring track progress scrubbing, precise timestamp formatting (`1:24` / `3:50`), volume slider, mute toggle, and Queue navigation (Next / Previous track).
- ❤️ **Favorites Library**: Save favorite tracks with persistent local storage, "Play All Favorites" continuous queue, and clear actions.
- 🔲 **Grid & List Layout Switcher**: Choose between clean list view or rich visual grid view.
- 🌙 **Dark & Light Themes**: Smooth transitions between Dark Mode (deep obsidian & neon accent) and Light Mode (vibrant coral & clean paper).
- 📱 **Landscape & Mobile Responsiveness**: Seamless experience across smartphones, tablets, laptops, and wide desktop screens in both portrait and landscape orientation.

---

## 🚀 Setup & Installation

### 1. Configure YouTube API Key
The YouTube API key is configured in `.env`:
```env
REACT_APP_YOUTUBE_API_KEY=AIzaSyBEiXKHdxZTQupcOQSDCSCIcb-CdbTLTok
```

### 2. Install Dependencies & Start

```bash
npm install
npm start
```

Runs the application at `http://localhost:3000`.

---

## 🛠️ Project Structure

```
src/
├── components/
│   ├── Header.js / .css        # Abel Music logo, navigation tabs, theme toggle
│   ├── SearchBar.js / .css     # Glassmorphic search field, genre chips, popular artist tags
│   ├── TrackCard.js / .css     # Track item with duration badge, view count, animated equalizer
│   ├── Player.js / .css        # Sticky bottom audio player with timeline, volume & prev/next
│   ├── VideoModal.js / .css    # HD YouTube video player overlay
│   ├── SearchView.js / .css    # Hero banner, category selector, list/grid results
│   └── FavoritesView.js / .css # Personal saved favorites library
├── context/
│   └── AppContext.js           # Central state for player, favorites, queue, theme & video modal
├── hooks/
│   └── useSearch.js            # Debounced YouTube search hook with category filter & pagination
├── utils/
│   └── youtube.js              # YouTube Data API v3 client, duration parser & view formatter
├── App.js                      # Root application layout
├── index.js                    # React entry point
└── index.css                   # Global variables, themes, animations & landscape media queries
```

---

## 📱 Landscape & Responsive Testing

The application includes explicit media queries for mobile and tablet landscape orientation:
- `@media (orientation: landscape) and (max-height: 600px)`: Compact header and player dimensions maximize result visibility.
- Touch target sizes (minimum 44px) ensure effortless interaction on touch devices.
