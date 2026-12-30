# QA Checklist — 17Cadence

## Automated Verification
- [ ] `pnpm run check-types` exits `0`
- [ ] `pnpm run lint` exits `0` (`0` errors, `0` warnings)
- [ ] `pnpm run test` exits `0` (`All SRS and schema tests passed!`)
- [ ] `next build` exits `0` (26 routes + `ƒ Proxy (Middleware)`)

## Manual Cross-Device & UX Verification
- [ ] `/login` card centered vertically and horizontally on desktop & mobile (`min-h-[100dvh]`)
- [ ] Unauthenticated visit to `/` redirects to `/login`
- [ ] Sign Up / Sign In persists session across reloads; Sign Out clears session
- [ ] `EN | FR | DE` navbar switcher updates labels cleanly
- [ ] Sweet female voice plays across `/`, `/learn`, `/news`, `/speak`, `/think`, `/write`, `/bridge`
- [ ] `/news` loads live RSS articles for all 9 sources (`bbc`, `toi`, `ht`, `france24`, `rfi`, `lemonde`, `tagesschau`, `dw`, `spiegel`)
- [ ] `/awards` downloads crisp PNG & JPG and prints horizontal landscape PDF with no browser URL/date footer
- [ ] iPhone Safari: `Add to Home Screen` launches standalone PWA with bottom tab bar and no auto-zoom on input focus
- [ ] Light Mode & Dark Mode contrast verified across all screens
