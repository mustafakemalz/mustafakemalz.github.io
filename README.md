<div align="center">

<a href="https://muskz.tech"><img src="./.github/assets/v2/01-hero.png" alt="muskz.tech hero: a dotted Earth in space with the MUSKZ/ wordmark" width="100%" /></a>

# muskz.tech

**Personal site of Mustafa Kemal Göçer (Muskz). Electrical & electronics engineer and full-stack developer in Adana, Turkey.**

Black, white and one emerald `#10B981`. On the home page the dotted Earth leads to the work: its points fly from Adana to Dammam, build a real project screenshot, scatter into a crosshair, then into a 61-key keyboard. The longer scroll film has its own page.

[Live site](https://muskz.tech) · [Links](https://muskz.tech/links) · [Card](https://muskz.tech/card) · [Setup](https://muskz.tech/setup)

</div>

---

## The film

`/film` is one long scene. As you scroll, the same set of points, the Earth's landmasses from Natural Earth data, travels through every stage. No video files are used. Each frame is drawn live on a single `<canvas>`.

<img src="./.github/assets/v2/film-strip.png" alt="Seven stages of the scroll film: space, Earth, Adana, grid, PCB, code, terrain" width="100%" />

| Stage | What happens |
| --- | --- |
| Space → Earth | A small planet grows into an orthographic, dotted globe. |
| Earth → Adana | The globe turns and zooms in until Adana is in the center. |
| Map → PCB | The same points line up along the traces, pads and chips of a circuit board. |
| PCB → Code | The board separates into its four layers, then its traces unfold into lines of code. |
| Terrain | The points settle into a slow dot terrain that stays behind the rest of the page. |

<img src="./.github/assets/v2/02-adana.png" alt="The globe zoomed in on Adana, Turkey" width="100%" />

## The circuit board

The board is laid out in code (`public/scene.js`) on a 60×36 grid: an ESP32, an MCU, a driver, two edge connectors and a meander antenna. Trace bundles run in parallel, turn at 45° and never cross on the same layer. As you scroll, it tilts and separates into silkscreen, top copper, ground plane and bottom copper, with vias joining the layers. Only live signals are emerald.

<img src="./.github/assets/v2/03-pcb.png" alt="Dotted four-layer circuit board, separated into its layers" width="100%" />

<img src="./.github/assets/v2/04-code.png" alt="The board dissolving into lines of code" width="100%" />

## Lab

The Lab section is about the work I do at home: homelab, IoT, smart assistants and the smart home.

- **Homelab panel.** It shows live CPU, RAM, temperature, uptime and service status from my ThinkCentre (Debian 13). A small Python server reads the values with `psutil` and exposes only `/status`, and Tailscale Funnel makes it reachable from the site. It updates every 15 seconds.
- **Smart home model.** A wireframe house in 3D. Hover over a room to see what's automated in it.
- **Nico network map.** Nico, my assistant, sits in the middle with the devices it talks to around it. Data moves between them as random, animated packets.

## Pages

<img src="./.github/assets/v2/sitemap.png" alt="Site map: home, links, card, setup, easteregg, 404" width="100%" />

| Route | Page |
| --- | --- |
| `/` | Home: intro, three selected projects, other work, lab, contact form |
| `/ridge-axis`, `/fragstat`, `/opencontroller` | Case studies: problem, solution, result |
| `/film` | The scroll film |
| `/links` | All links on one page |
| `/card` | Digital business card. It tilts with the mouse, flips to a QR code and can be saved to contacts (`.vcf`) |
| `/setup` | Equipment |
| `/easteregg` | Hidden. Type `musk` or the Konami code on any page |
| `/404` | For lost visitors |

## Stack

- Plain HTML, CSS and JavaScript, with no framework
- Canvas 2D for the film, the board and the project screens; Three.js r128 (loaded on demand) for the two Lab scenes
- Supabase for the contact form (insert-only table, locked with row-level security)
- Python + Tailscale Funnel for the homelab status endpoint
- Built with Vite and deployed by Vercel on every push to `main`

`prefers-reduced-motion` is respected everywhere: the film is replaced by a still hero and the 3D scenes draw a single frame.

## Run locally

```bash
npm install
npm run dev      # local server with live reload
npm run build    # output in dist/
```

The site files live in `index.html` and `public/`. Vite copies `public/` as-is, so `/links` is served from `public/links.html` (`cleanUrls` in `vercel.json`).

The Turkish pages are the only source for text. After the build, `scripts/en.mjs` writes the English copies to `/en`. If a Turkish sentence changes without its translation, the build fails.

## Credits

Coding and keyboard clips: [Mixkit 1728](https://mixkit.co/free-stock-video/software-developer-working-on-code-screen-close-up-1728/) and [51609](https://mixkit.co/free-stock-video/fingers-pressing-the-backlit-gaming-keyboard-51609/), Mixkit Stock Video Free License. Land data: [Natural Earth](https://www.naturalearthdata.com/). The previews in this README are frames rendered from the site's own drawing code.

---

<div align="center"><sub>© 2026 Muskz · Adana, TR</sub></div>
