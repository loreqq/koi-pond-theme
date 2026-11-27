# Koi Pond theme for Claude

A bright, pixel-mosaic look for the Claude desktop and mobile apps. Pale jade water is drawn as soft tiles, with lily pads and two koi (an orange-and-white kohaku and a black, white and red showa). The koi swim slow loops all around the pond, turning to face the way they go, and leave rippling wakes behind their tails. Accents are koi orange.

## What it changes

- **Colours:** a jade-tinted light palette with koi-orange accents. The theme always shows in light mode.
- **Background:** an animated pixel pond. If you turn on reduced motion, the koi rest in place and the ripples are hidden.
- The terminal and code editors don't draw themes, so they keep their usual look.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install koi-pond --marketplace <your-github-username>/koi-pond-theme
```

Answer `y` to add the marketplace, then choose **user** scope so the theme applies to every project.

From a shell:

```bash
claude plugin install koi-pond --marketplace <your-github-username>/koi-pond-theme
```

## Files

- `hooks/register.tsx`: sets the colours and draws the background.
- `hooks/scene.ts`: the pixel pond scene (koi, lily pads, ripples).
- `hooks/make-colors.js`: builds the full palette from a few seed colours.

## License

MIT
