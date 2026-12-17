# Zaid Asaireh — Portfolio

A responsive personal portfolio for a full-stack developer focused on ASP.NET Core, Angular, React, JavaScript, TypeScript, and SQL Server.

## Features

- Selected projects: TijarahJo, CarePoint, and StockPilot, with zoomable screenshots, project summaries and engineering notes.
- The screenshots use demo data. The chat, scheduling and inventory views were rendered locally with fictional records.
- Select a screenshot to open it, then tap a detail or choose Zoom in. Swipe, scroll or use the arrow keys to pan. Escape closes the preview.
- TijarahJo demo, CarePoint homepage and StockPilot demo guide.
- Links to the implementation and tests in each project repository.
- Dark by default, with an optional light theme stored locally. The WebGL hero reacts to pointer movement and stays still with reduced motion. A static image is available when WebGL 2 is unavailable.
- Project views support horizontal swipes, keyboard selection and tap-to-zoom.
- Responsive navigation with current-section indicators and keyboard focus states.
- The sharing image and Open Graph metadata use the production URL at https://zaid-portfolio-phi.vercel.app/. Update the absolute URLs in `dist/index.html` if the domain changes.
- Technical skills, education, certifications, training, contact links and a downloadable PDF CV.
- Local fonts and artwork; no third-party runtime dependencies.

## Run locally

With Node.js installed, run:

```sh
npm run dev
```

Open http://localhost:4173. No dependency installation is required.

To use another port:

```sh
npm run dev -- --port 3000
```

## Deploy to Vercel

Import this repository into Vercel. The included `vercel.json` selects these settings:

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Framework preset | Other |
| Build command | Empty; static files are already ready |
| Install command | Empty; no dependencies |
| Output directory | `dist` |
| Environment variables | None required |

The site is static HTML, CSS, and JavaScript. Vercel serves `dist`; the local development server is not used in production.

See [Vercel's build configuration documentation](https://vercel.com/docs/builds/configure-a-build) for the static deployment settings.

## Edit the site

| File | Purpose |
| --- | --- |
| `dist/index.html` | Content, sections, and project case studies |
| `dist/styles.css` | Layout, colors, typography, and responsive styles |
| `dist/script.js` | Navigation, email copying, and reveal effects |
| `dist/assets/` | Artwork, fonts, and font license |
| `dev-server.mjs` | Local static preview server |
| `vercel.json` | Deployment settings |

Keep project claims aligned with the linked code. The case studies describe the repositories; they do not claim that every referenced test was run during portfolio preparation.

## Asset attribution

Nimbus font licensing information is included in `dist/assets/font-license.txt`.


## Assets

Technology icons come from [Devicon](https://github.com/devicons/devicon) 2.18.0 under the included [MIT license](dist/assets/icons/devicon-license.txt). The organization marks come from the [Codenet Labs](https://codenetlabs.com/en/home) site icon and the Step by Step training certificate. Logos belong to their respective owners.
