# Ball

A slingshot ball with blue and orange portals that fly it between screens: laptops, phones, any number of browser windows.

Two files, no dependencies: `index.html` (the game) and `server.js` (a tiny relay that passes the ball between screens).

## Run it on N devices

1. **Start the server** on one computer (needs [Node.js](https://nodejs.org)):
   ```sh
   node server.js
   ```
2. **Find that computer's IP address** on your network:
   - Linux: `ip -4 addr` (or `hostname -I`)
   - macOS: `ipconfig getifaddr en0`
   - Windows: `ipconfig`
3. **Put every device on the same network** as that computer (same Wi‑Fi, or a phone hotspot / USB tethering).
4. **Open the game on each screen**, giving each one a number with `?n=`:
   ```
   http://<ip>:8000/?n=1      ← laptop window 1
   http://<ip>:8000/?n=2      ← laptop window 2
   http://<ip>:8000/?n=3      ← phone
   http://<ip>:8000/?n=4      ← another phone …
   ```
   On the computer running the server you can use `localhost` instead of the IP. Several windows on one computer each count as a screen.

Each screen shows its number at the top. Reload a screen to rejoin.

## How the portals connect

The screens form a loop in number order: 1 → 2 → 3 → … → N → back to 1.

- **Blue** sends the ball forward to the next screen and it comes out of that screen's **orange**.
- **Orange** sends it backward to the previous screen and it comes out of that screen's **blue**.
- **Alone** (one screen, or the page opened straight from a file) blue and orange link to each other on the same screen.

The text next to each portal (`→ #2`) shows where it leads.

The numbers don't need to be 1..N without gaps. Screens are simply sorted, so `?n=10`, `?n=20`, `?n=30` also works. A screen that skips `?n=`, or asks for a number that's already taken, gets the lowest free number.

There's exactly **one ball** across all screens. The server gives it to the first screen that connects, and if the screen holding it leaves, the ball moves to another screen.

## Controls

- **Launch:** press on the ball, pull back, let go. Dotted dots show the path.
- **Move a portal:** drag the blue or orange line onto any wall (left, right, top, bottom).

## Tuning

Constants at the top of the `<script>` in `index.html`: `GRAVITY`, `BOUNCE`, `FRICTION`, `LAUNCH_POWER`, `MAX_PULL`, `RADIUS`, `PORTAL_LEN` (`Infinity` = whole wall), `MIN_EXIT`.

## Troubleshooting

- **A phone can't load the page:** the computer's firewall is probably blocking port 8000, or the phone is on a different network. Some phones put hotspot devices and USB-tethered devices on separate networks that can't see each other.
- **The ball went to the wrong screen:** check the numbers at the top of each screen and reload any that are wrong.
- **The ball vanished:** if delivery fails it pops back out of your own other portal. If the server restarted, reload every screen and the ball respawns.
