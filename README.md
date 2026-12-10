# Minnal Murali — മിന്നൽ മുരളി

A cinematic, scroll-driven 3D parallax website for **Minnal Murali**, Kerala's lightning superhero.

Scroll down and the hero comes out of a monsoon storm. He zig-zags through lightning strikes and lands in a rain-soaked Kerala village with a shockwave, glowing ground cracks, sparks and mud. Visitors can then **call Minnal Murali** on the hotline or **book a rescue** with the form.

## Features

- **3D storm**: rain and drifting cloud layers rendered with Three.js, lit by lightning flashes.
- **Scroll story**: GSAP ScrollTrigger pins the intro and drives the hero's descent. Lenis provides the smooth scrolling.
- **Parallax layers**: storm sky, Western Ghats and village layers that react to scrolling and to mouse movement.
- **Particles**: canvas effects for rain splashes, speed lines and impact debris.
- **Call section**: a one-tap `tel:` link plus a copy-number button.
- **Booking form**: saves requests to Supabase, with validation and a reference code for each booking.
- **Accessibility**: respects `prefers-reduced-motion` and works with keyboard and touch.

There is no build step. The site is plain HTML, CSS and JavaScript, with libraries loaded from CDNs.

## Project structure

```
index.html            the whole site (styles, markup, scripts)
config.js             hotline number + Supabase keys (public values only)
img/                  sky, hills, village and hero images (WebP)
supabase/schema.sql   bookings table + row-level security
vercel.json           caching and security headers
```

## Run locally

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy to Vercel

1. Import this repo at https://vercel.com/new.
2. Set **Framework Preset** to *Other*. Leave the build command empty and set the output directory to `.`.
3. Click **Deploy**. Each push to `main` redeploys automatically.

## Turn on bookings (Supabase)

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Copy the **Project URL** and the **anon / publishable key** from Project Settings → API into `config.js`.
4. Commit and push. Bookings will show up in **Table Editor → bookings**.

The anon key is safe to expose in the browser. Row-level security only lets visitors *insert* bookings, never read, change or delete them. Never put the `service_role` key in this repo.

## Customize

- **Hotline**: set `hotline` in `config.js`.
- **Hero image**: replace `img/hero.webp` with a tall transparent PNG or WebP. Higher resolution looks sharper.
- **Backgrounds**: replace `img/sky.webp`, `img/hills.webp` or `img/village.webp`. The village layer needs a transparent sky.

## Contributing

Pull requests are welcome. Please keep the site build-free and test on mobile. Also check it with reduced motion turned on.

## License

The **code** is released under the [MIT License](LICENSE).

The **Minnal Murali name, character and artwork**, and the images in `img/`, are **not** covered by the MIT License. They belong to their respective rights holders and are used here with permission. Do not reuse them without permission from the rights holders.
