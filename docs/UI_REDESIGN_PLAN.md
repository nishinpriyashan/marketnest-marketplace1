# MarketNest – Premium 3D UI/UX Redesign Plan

## 1. Visual Direction & Design Tokens
- **Palette:** Primary Navy `#101828`, Secondary Navy `#14213D`, Electric Blue `#2563EB`, Accent Orange `#FF8A00`, Background `#F5F7FB`, Surface `#FFFFFF`, Text `#111827`, Muted Text `#667085`.
- **Typography & Spacing:** Editorial display headings with tight tracking, balanced whitespace, refined 1px borders, soft layered shadows, and selective glassmorphism on sticky scrolled navigation.

## 2. 3D & Motion Architecture
- **Cinematic 3D Hero (`Hero3DCanvas`):** Lazy-loaded (`next/dynamic` with `ssr: false`) React Three Fiber scene rendering an interactive, studio-lit composition (flagship wireless earbuds/audio pod + smartphone + floating accent rings) over a deep cosmic navy horizon glow (`#060B19` -> `#101828`), with mouse parallax, gentle float, and automatic static/CSS-3D fallback for reduced-motion or WebGL-unavailable devices.
- **3D Card Interaction (`TiltCard`):** Subtle GPU-friendly 3D perspective tilt (`rotateX`/`rotateY` capped at ±5°), soft elevation, image zoom, and quick-view/add-to-cart feedback, respecting `prefers-reduced-motion`.
- **Smooth Scrolling (`LenisProvider`):** Smooth desktop scrolling via `lenis`, respecting `prefers-reduced-motion`.

## 3. Section-by-Section Redesign
- **Header & Announcement Bar:** Slim animated announcement bar + sticky glassmorphic header on scroll + animated search bar focus + compact category strip.
- **Homepage:** Cinematic 3D Hero, Premium Category Showcase, Featured Products with 3D tilt, Flash Deals with real expiration timestamp countdown + animated stock/deal progress bar, Editorial Featured Sellers, Tech/Lifestyle Showcase band, Trust & Service strip, and refined Footer.
- **Product Detail, Cart, Checkout & Dashboards:** Unified design tokens (`#101828`, `#2563EB`, `#FF8A00`, `#F5F7FB`), zoomable gallery, multi-step checkout progress indicator, and clean high-legibility Seller & Super Admin dashboards.
