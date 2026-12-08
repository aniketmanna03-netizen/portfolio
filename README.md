# 🌸 SAKURA NIGHT (桜夜)
### A Floating 3D Japanese Portfolio World for Aniket Manna
**Role:** AI & Machine Learning Enthusiast | Aspiring Software Developer  
**Tagline:** *“Building ideas into intelligent solutions.”*  
**Location:** Pune, Maharashtra, India

---

## ⛩️ Concept & Vision
**SAKURA NIGHT** is a one-of-a-kind, Awwwards-caliber personal portfolio designed as an interactive, continuous 3D night world. Floating procedural islands, a giant glowing moon with procedural craters, a misty Mt. Fuji silhouette, torii gates, stone lanterns, rising paper lanterns, and a majestic glowing central Sakura Tree immerse the visitor. 

Pink sakura petals (or autumn maple leaves) drift constantly through the garden with GPU-instanced physics and wind-swirl cursor repulsion. There is no standard flat page scrolling: each branch of the sakura tree serves as an interactive portal to a distinct section of Aniket's work, education, and passions.

---

## 🎨 Dual Theme System (Sakura Night ↔ Ember Autumn)
Press **`T`** or click the theme switcher in the top-right HUD to trigger a 1.4s animated radial wipe transition:
- **Sakura Night (Default):** Deep midnight violet (`#07060f` → `#140b2b`), luminous sakura pinks (`#ff8fc1`, `#ffb7d5`), and moonlight violet (`#f4eefc`).
- **Ember Autumn:** Rich smoky charcoal (`#0b0605` → `#1c0d07`), warm amber/gold (`#ff7a30`, `#ffb347`), and fiery crimson (`#e63946`).
- **Dynamic Shader Morphing:** The GPU petal shader smoothly morphs from notched sakura petals into 5-lobed *momiji* maple leaves, background stars shift to embers, the tree foliage shifts to autumn hues, and lantern glows warm up.

---

## 📁 Project Architecture
```
Portfolio/
├── index.html                   # Master entrypoint (SEO, OpenGraph, Favicon, HUD)
├── package.json                 # Three.js, GSAP, Vite
├── vite.config.js               # Dev server & bundling config
├── netlify.toml                 # Netlify deployment configuration & cache headers
├── public/
│   ├── favicon.svg              # Sakura petal SVG vector favicon
│   └── assets/
│       ├── aniket-original.jpg  # Copied from original upload
│       ├── aniket-800.webp      # Precision-cropped 800x800 upper-torso portrait
│       ├── aniket-1200.webp     # High-resolution 1200x1200 portrait
│       ├── aniket-fallback.jpg  # Fallback JPEG portrait
│       └── resume.pdf           # (Place your PDF here to auto-activate the Resume button)
└── src/
    ├── main.js                  # Master application orchestrator & 60fps render loop
    ├── content.js               # SINGLE SOURCE OF TRUTH (All facts, bio, projects & TODOs)
    ├── themes.js                # Dual-palette color definition & shader uniform maps
    ├── world/
    │   ├── scene.js             # Three.js scene, camera, resize, rolling 60-frame adaptive DPR
    │   ├── moon.js              # Procedural crater shader + Fresnel glow + 5-click easter egg
    │   ├── background.js        # Sky gradient, Mt. Fuji silhouette, drifting mist, starfield
    │   ├── islands.js           # Floating rock islands, Torii gate, glowing stone lanterns
    │   ├── tree.js              # Merged procedural trunk, 7 branches & interactive glowing buds
    │   ├── petals.js            # GPU instanced petals/leaves + cursor wind repulsion + storm event
    │   └── lanterns.js          # Drifting instanced paper lanterns with warm candle flicker
    ├── intro/
    │   └── intro.js             # 6.5s master GSAP prologue (stamp counter, ripple, sumi-e reveal)
    ├── branches/
    │   └── manager.js           # 3D raycasting, curved fly paths, and 7 signature openings
    ├── games/
    │   ├── arcade.js            # Shrine arcade modal hub, high scores in localStorage, Konami code
    │   ├── audio.js             # Procedural WebAudio synthesizer (zen chimes, whooshes, blips)
    │   ├── petalCatch.js        # Game 1: 45s basket catch with combo multiplier & thorny twigs
    │   ├── neonSnake.js         # Game 2: Neon snake eating code keywords (def, for, if, while)
    │   ├── codeNinja.js         # Game 3: Type-to-slice parabolic keywords with ink slash
    │   └── moonMemory.js        # Game 4: 8-pair lunar tech matching game
    ├── ui/
    │   ├── cursor.js            # Contextual magnetic cursor, petal trail & click bursts
    │   ├── float.js             # Pointer depth parallax & device orientation gyroscope
    │   └── quickview.js         # Accessible classic scrollable portfolio view for recruiters
    └── styles/
        ├── main.css             # Base reset, CSS custom properties & canvas
        ├── intro.css            # Cinematic prologue styling & stamp counter
        ├── panels.css           # 3D flip card, coverflow, makimono scroll, origami letter
        ├── cursor.css           # Cursor rings & contextual tags
        ├── games.css            # Arcade modal & canvas HUD
        └── quickview.css        # Clean, responsive standard portfolio view
```

---

## 🛠️ How to Edit Content & Customise

### 1. Updating Facts & Projects (`src/content.js`)
All content displayed across the 3D world and Quick View is driven by **one single file**: `src/content.js`.
- Open `src/content.js` in your editor.
- Update your bio, college program name, graduation year, project details, and skills.
- To set skill proficiencies, assign a number from `0` to `100` to the `level` property (e.g. `level: 85`). While `level: null`, proficiency meters stay hidden with no fabricated numbers.
- To add project links, replace `null` with your actual GitHub or live demo URLs in `repoUrl` and `demoUrl`. The buttons will automatically transform from disabled TODOs into active links.

### 2. Updating Your Profile Photo
Your portrait is already cropped and saved in `public/assets/`:
- `public/assets/aniket-800.webp` (800x800 for cards)
- `public/assets/aniket-1200.webp` (1200x1200 high-res)
- `public/assets/aniket-fallback.jpg` (JPEG fallback)
If you wish to update it in the future, simply replace these files with your new square portrait.

### 3. Adding Your Resume (PDF)
- Place your compiled PDF resume at `public/assets/resume.pdf`.
- The portfolio automatically detects the resume and switches the button from `"Resume — coming soon"` (disabled) to `"View Resume (PDF)"` (active).

---

## 🚀 How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. View in browser
# Open http://localhost:5173
# Append ?fps to the URL to monitor real-time frame rates: http://localhost:5173/?fps

# 4. Create production build
npm run build
```

---

## 🌐 Deploying to Netlify via GitHub

The project is fully Netlify-ready out of the box with `netlify.toml` and built-in Netlify Forms for the contact section.

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "feat: SAKURA NIGHT 3D Japanese Portfolio World"
   git push origin main
   ```
2. **Log into Netlify** ([netlify.com](https://www.netlify.com/)) and click **"Add new site" > "Import an existing project"**.
3. **Select GitHub** and choose your repository: `aniketmanna03-netizen/portfolio`.
4. Netlify will automatically detect settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **"Deploy site"**. Netlify will build and deploy your site in seconds!
6. **Contact Form Submissions:** Form entries from both the 3D origami letter and Quick View will automatically appear in your **Netlify Dashboard > Forms** tab with zero backend required.

---

## 🎮 Easter Eggs
- **Petal Storm from the Moon:** Click the giant glowing moon **5 times** in succession to trigger a swirling petal storm across the garden!
- **Konami Code:** Press `↑ ↑ ↓ ↓ ← → ← → B A` on your keyboard anywhere in the site to unleash the legendary petal storm accompanied by zen chimes!

---

## 📝 Aniket's Content Checklist (Items to Fill)

| Section | Field | Current Value | Action Needed |
| :--- | :--- | :--- | :--- |
| **Education** | Program Name | `"TODO: Program Name"` | Enter your exact degree (e.g., B.Tech in CSE & AI) in `src/content.js` |
| **Education** | Graduation Year | `"TODO: Expected Graduation Year"` | Enter expected graduation year (e.g., 2028) in `src/content.js` |
| **Skills** | Skill Levels | `level: null` | Add numerical levels (1-100) when ready to display proficiency meters |
| **Projects** | KisanLens AI Repo/Demo | `repoUrl: null, demoUrl: null` | Add GitHub link or demo URL once repository is public |
| **Projects** | Restaurant Ordering Stack | `isPlannedStack: true` | Confirm final tech stack in `src/content.js` |
| **Projects** | Restaurant Repo/Demo | `repoUrl: null, demoUrl: null` | Add GitHub link or demo URL |
| **Projects** | Python Mini Projects Repo | `repoUrl: null` | Add repository link |
| **Achievements**| ISH College Event | `"TODO: Full event name & date"` | Enter full name and year of ISH competition |
| **Achievements**| Buildathons/Hackathons | `"TODO: Specific hackathon names"` | Add specific names and dates of hackathons attended |
| **Learning** | AI/ML Topics | `"TODO: Specific topics"` | List specific AI areas (e.g., PyTorch, Transformers, Deep Learning) |
| **Assets** | Resume PDF | Not present | Place `resume.pdf` into `public/assets/` |

---

*Designed & engineered with precision for Aniket Manna.*
