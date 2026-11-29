# Roydon Rebello: Cybersecurity Portfolio

Personal portfolio of **Roydon Florian Rebello**, Cyber Security Analyst (VAPT · Web, API & Mobile Application Security · CRTA).

The site looks like a Kali-style Linux desktop: each section opens as a draggable window, the intro is an interactive terminal (`help`, `whoami`, `experience`, `neofetch`…), and the wallpaper is an animated **simulated** cyber-attack map.

Plain HTML, CSS and JavaScript with no build step and no dependencies.

## Files
| File | What it does |
|---|---|
| `index.html` | All content: windows, desktop icons, panel, dock |
| `style.css` | Theme (colours in `:root`), window manager and responsive styles |
| `main.js` | Tool list, loader, clock, window manager, interactive terminal |
| `threatmap.js` | Wallpaper: simulated attack map (random demo data, not real attacks) |
| `favicon.svg` | Tab icon |

## Run locally
Open `index.html` in a browser.

## Notes
- Works without JavaScript too: the windows simply stack and the page scrolls.
- Phones get full-screen windows and a bottom dock.
- The attack map is randomly generated for visual effect and is labelled "SIMULATED".
