# Contributing to Minnal Murali

Thanks for helping build Kerala's lightning hero a home on the web. Bug fixes, animation polish, accessibility work, Malayalam copy and new sections are all welcome.

## Ground rules

- **No build step.** The site is plain HTML, CSS and JavaScript. Please don't add a bundler or framework without opening an issue to discuss it first.
- **Performance matters.** The scroll story has to stay smooth on mid-range Android phones. Test on mobile.
- **Respect reduced motion.** Anything new that moves must stop or simplify under `prefers-reduced-motion: reduce`.
- **Character art is not open source.** Don't add, edit or replace images of Minnal Murali unless a maintainer asks you to. See [License](README.md#license).
- Be kind. See the [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

1. Fork the repo and clone your fork.
2. Run the site locally:
   ```bash
   npm run dev        # or: python3 -m http.server 8080
   ```
3. Open the local address it prints and scroll through the whole page.

You only need Node.js for `npm run dev` and `npm run check`. Nothing else has to be installed.

## Where things live

| File | What it does |
| --- | --- |
| `index.html` | Page structure: intro scene, powers, call, booking, footer |
| `css/style.css` | All styles, in the same order as the page sections |
| `js/main.js` | Three.js storm, GSAP scroll timeline, particles, call and booking logic |
| `config.js` | Hotline number and Supabase keys (public values only) |
| `img/` | Background layers and the hero image |
| `supabase/schema.sql` | Bookings table and security rules |

Useful places in `js/main.js`:

- `strike()` draws a lightning bolt and flash.
- `initStorm()` sets up the 3D rain and clouds.
- The `gsap.timeline({ scrollTrigger … })` block runs the hero's descent. Timings are in timeline seconds, and the landing is the `impact` label.
- `impact()` and `fxLoop()` handle the shockwave, cracks and particles.
- `saveBooking()` saves the booking form.

## Making a change

1. Create a branch: `git checkout -b fix/short-description`.
2. Make your change and keep it focused on one thing.
3. Run the checks:
   ```bash
   npm run check
   ```
4. Test in at least one desktop browser and one phone, or with your browser's mobile emulation. Also test with reduced motion turned on.
5. Open a pull request using the template. Add a screen recording or GIF for anything visual.

### Commit messages

Use short, present-tense messages, for example `Fix hero jitter on iOS Safari` or `Add Malayalam captions`.

## Good first contributions

- Add Malayalam (മലയാളം) versions of the section text.
- Improve keyboard focus styles and screen-reader labels.
- Add thunder sound with a mute toggle, and keep it off by default.
- Tune the particle counts on low-end devices.
- Add a WhatsApp booking option as an alternative to Supabase.

Look for issues labelled **good first issue** and **help wanted**.

## Reporting bugs and ideas

Use the issue templates. For bugs, include your browser, your device and the steps to reproduce. If you find a security problem, follow [SECURITY.md](SECURITY.md) and don't open a public issue.
