# Sofia Museichuk — multilingual portfolio

## Current status · 7 November 2026

**Live portfolio:** [Open the website](https://sofia-muse.github.io/). The English home page loaded successfully on GitHub Pages. This is not a Vercel deployment. [Ukrainian](https://sofia-muse.github.io/uk/) · [Russian](https://sofia-muse.github.io/ru/) · [Hebrew](https://sofia-muse.github.io/he/). Privacy and accessibility documents remain drafts, as described below.

![Live GitHub Pages portfolio](docs/screenshots/portfolio-live.jpg)

Captures from 7 November 2026; existing portfolio captures are explicitly labeled above.

Static HTML, CSS and JavaScript, with a Python generator. No framework migration, backend form service, paid API or analytics.

## Run locally

Run `python scripts/build-locales.py`, then `python -m http.server 8080 --bind 127.0.0.1` from this directory. Open http://localhost:8080/ru/ (or / for English, /uk/, /he/).

## Source and editing

- Home: `localization/index.en.html`.
- Project and information pages: `localization/pages/*.en.html`.
- Route registry: `localization/pages.json`.
- Translations: `localization/translations.tsv` (EN|RU|HE), `localization/uk.json`.
- Generate again after content changes. Generated index files should not be edited directly.
- The generator builds 44 pages, shared translation dictionaries, legacy-anchor redirects, the insurance simulation bundle and sitemap.
- Layout refinements: `page-structure.css`, `layout-refinement.css`, `portfolio-pages.css`; shared styles: `cyber.css`.
- Gallery: `gallery.js` / `gallery.css`; accessibility and consent have their own files.
- Insurance simulation source: `demo-model.mjs` and `demo-ui.js`. `insurance-demo.js` is generated as a deferred classic bundle for compatibility with local static servers.

## Pages

Each language has four primary pages (`/`, `/projects/`, `/about/`, `/contact/`) plus `/projects/client-dashboard/`, `/projects/cartograph/`, `/projects/life-rpg/`, `/projects/insurance-api/`, `/privacy/`, `/accessibility/`. Language switching preserves the page and hash. Old engineering anchors redirect to their case pages.

Home order: rooftop hero/clouds, three services, two compact featured projects, Gal's permitted testimonial and a contact link. The projects overview owns the desk scene and all case links. About owns the bench scene, experience, languages and CV. Contact owns the process, email brief and FAQ. Case and information pages have ordinary navigation and no floating drone.

## Privacy and limitations

The enquiry prepares a local email draft; the visitor sends it in their email client. Nothing is submitted automatically. No analytics. The necessary consent cookie lasts 180 days. Optional preferences are saved only after permission; withdrawal removes them.

Privacy and accessibility pages are explicitly drafts. Confirm business details, email retention and final hosting with appropriate professional advice before publication. No claim of full legal or accessibility compliance. NVDA/VoiceOver and CV PDF audits remain outstanding.

Commercial diagrams are explanatory, not client screenshots. Client identity remains anonymous; Gal's agreed attribution is retained. Personal-project screenshots come from local demos. Insurance is a browser simulation, not a hosted API. No measured business impact is claimed.

## Verification

Run `python scripts/check-site.py` for IDs, headings, ARIA references, paths, cross-page anchors, metadata and language routes. JavaScript syntax and API model checks were also performed. Browser checks covered 28 pages at 320/390/768/1440 px, normal and 150% text, Hebrew RTL, keyboard dialogs, consent, enquiry preview and API retry/conflict behavior.

Lossless WebP replacements reduce five illustration assets from 10,635,639 to 7,193,282 bytes (32.37%). Dimensions, sprite frames and decoded RGBA pixels are unchanged; originals are preserved. This is an asset-size comparison, not a measured LCP improvement. Secondary screenshots and artwork load lazily.

## Delivery

The repository contains the complete source and generated static pages. GitHub Pages is the hosting target; canonical URLs use https://sofia-muse.github.io/. Deployment depends on the repository Pages settings. Privacy and accessibility documents remain drafts for review before public use.

## Editorial refinement

Hebrew copy was edited for clearer, more direct wording. Redundant hero and about text was removed across languages. Testimonial quotation marks are inserted by the locale generator after translation; the approved quote text and translations are preserved. Shared spacing and Hebrew typography are refined in portfolio-pages.css.

## Day and night themes

The shared header offers a keyboard-accessible sun/moon switch on every language/page. The initial theme follows prefers-color-scheme until a manual choice. preferences.js applies the theme before body paint; theme.js handles the switch and transfers explicit choices through internal page URLs (?theme=day/night), including language links. No extra storage is used for this transfer. Optional storage still requires consent. theme.css remains the final stylesheet. Theme changes do not reset interactive demos. Daytime avatar clothes and drone shells use separate transparent sprite assets with the original frame dimensions; nighttime artwork remains intact.

Day city artwork was generated from the existing night-city composition and exported locally as assets/day-city-hero.webp (1600×900,264910 bytes) and assets/day-city-hero-mobile.webp (640×900,112190 bytes). Both hero and about reuse those URLs. Original nighttime assets remain intact; unconditional night-image preloads were removed so day visitors do not preload the night artwork. Screenshots are never inverted. Native selects, high-contrast settings and reduced motion remain available.

The Life RPG reflection is based on Sofia's own account: she likes turning habits into a game, had no clear initial vision, is proud of the result and continues developing the project in her free time. No business metrics were added. This update remains local until explicitly uploaded.

## Character motion

Home-only character-motion.js owns Sofia's sprite frames and gestures. It replaces the former avatar timers in guide.js and the loaded about-motion.js controller. The welcome is played once when visible; Wave to Sofia replays it. Random idle blinks occur after 8–14 seconds without whole-body idle rocking. The about avatar has short entrance, hover/focus and activation gestures. One gesture runs per actor, offscreen/hidden actors stop, and reduced motion or pause restores a still frame. Paused visitors receive a textual greeting and can toggle a static AR-glasses highlight.

The drone is 96 px above 1100 px, 64 px on tablets and 56 px on phones. It docks opposite accessibility when the side gutter cannot fit its size plus 24 px. One time-based controller caps speed/acceleration and waits 1.5 seconds after scrolling; crossings occur at least 35 seconds apart, through cached text/media-free corridors only. Geometry is invalidated on resize/content expansion/image or font loading. Dense layouts can defer crossings indefinitely. Interrupted crossings return to a safe rail: visible within 80 ms, fade complete by 210 ms. Hover, focus, panels, reduced motion and hidden tabs stop motion. The controller does not add storage or dependencies.

Run `node scripts/test-character-motion.cjs` and `node scripts/test-drone-flight.cjs` for gesture lifecycle and flight physics/corridor/recovery checks. Browser verification covered four languages, both themes and 320/390/768/1440 px at 100% and 150% text (64 combinations), rapid keyboard scrolling, wave activation, theme switching during a gesture, guide pause/open/close and accessibility hide/restore. Project pages retain ordinary navigation without the flying helper. This update is local only.

## Approved seated welcome

The first screen now uses `rooftop-character.css` and `rooftop-character.js`, loaded only on the four home pages. The existing city image is unchanged. Sofia sits on a foreground ledge at the approved small scale; the original standing welcome is removed, while the About character keeps its existing controller.

The 3.6-second greeting articulates the wrist, head and lower legs independently. It starts after a 1.5-second entrance delay, then repeats after quiet intervals of 22–32 seconds. Pointer entry or touch requests a greeting, with a 12-second cooldown and no interruption of an active gesture. No animation button is shown. Hidden/offscreen characters, system reduced motion and the shared animation pause cancel motion and restore the still pose. Theme changes do not restart it. The rooftop now uses separate theme artwork: the original light outfit by day and graphite clothes/shoes with cyan and magenta details at night. The city and animation timing remain unchanged. No new preferences, libraries or storage were introduced.

The WebP comes from the approved illustrated cutout, without personal photographs. Body masks subtract the exact union of the moving-part polygons, replacing the earlier rectangular holes that cut into the hair near the wrist. Keep masks and moving-part clips geometrically identical when adjusting the rig. Browser checks covered 32 combinations of language, theme and 320/390/768/1440 px width without horizontal overflow; keyboard replay, shared pause, mobile 150% text and the corrected mask were checked separately. Full assistive-technology certification is not implied. Changes remain local, unpublished.

## Reading scene in Selected work

The approved desk illustration appears next to the project introduction on the four project overview pages. `desk-reading.js` and `desk-reading.css` load only there; case and information pages exclude them. The image and its daylight recolor were approved separately. Both assets preserve the same seated composition, with charcoal clothes at night and light clothes by day. There is no readable code on the display, only abstract artwork and animated highlights. Personal photographs are not included.

A 6.5-second gesture starts after a 1.8-second delay when at least 45% of the scene enters view, then repeats after quiet intervals of 18–28 seconds. Pointer entry or touch requests the same gesture, with a 12-second cooldown and no restart during active motion. No animation button is shown. Hands, furniture and lower body stay still; a continuous deformation fades out above the shoulders, avoiding the former cutout seams. Canvas rendering is capped at 30 fps and skips unchanged poses. The image remains available as a static fallback. Offscreen/hidden scenes, reduced motion and the shared pause stop animation and restore the still pose. Theme switches decode the new illustration and preserve the current angle/timeline; stale asynchronous loads are ignored. No new storage or libraries are used.

Both final themes were checked in 64 combinations: four languages, 320/390/768/1440 px, normal/150% text, with no horizontal overflow or character outside the page. Keyboard replay/stop, the shared pause and a theme change at the held head pose were checked in the browser; console errors were absent. The static checker validates all 28 routes. Screenshots and the updated archive are in the task outputs. This update is local and has not been published.


## Approved bench scene (local, unpublished)

The About section now uses the approved seated bench illustration in both day and night clothing. `bench-character.js` owns its continuous canvas deformation: a 6.5-second head/cheek-hand gesture and free-ankle movement, with the bench and torso held steady. The first gesture follows a 1.4-second entrance delay; subsequent gestures have 19–26-second quiet intervals. Pointer entry or touch requests the same gesture with a 10-second cooldown. There are no animation buttons. The previous interactive about sprite/controller is no longer loaded by the home pages.

The shared pause and system reduced motion restore a static pose. Offscreen scenes and hidden tabs cancel motion and timers. Theme assets decode lazily, ignore stale results, and preserve the current angles when swapped. Both images remain static fallbacks if canvas is unavailable. Assets are local optimized WebP files; no personal photographs, libraries, analytics or storage were added. Case and information pages exclude the scene scripts and styles.

Validation: all 28 generated pages pass local asset, anchor, ARIA and metadata checks. Browser checks passed for all four home-page languages, both themes and widths 320/390/768/1440 (32 combinations); Hebrew at 320 px with 150% text also fits. Pointer activation, shared pause and theme changes were checked without JavaScript errors. Screenshots are saved in the task outputs directory.


The stronger desk and bench gestures were approved and applied locally. The desk head now turns up to 7.5 degrees toward the screen and 3.8 degrees back over 6.5 seconds. The bench head/cheek-hand amplitude is 6 degrees, with a 9-degree free-ankle amplitude under the existing smooth envelope. These are the same settings as the approved stronger-character-motion preview. Body/furniture geometry, idle intervals, pointer cooldowns, themes and shared pause behavior are retained.


## Rooftop clouds

Two lightweight CSS cloud layers drift behind the rooftop character over 32/43-second alternating cycles. Day clouds are white; night clouds use a subdued blue-gray palette. They stay outside the desktop text column and behind the character/ledge. Intersection visibility and the document visibility state pause the cloud animations. Shared motion pause, reduced motion, high contrast and print are respected. No new image assets, libraries or storage are used. The cloud stylesheet is excluded from project/information pages. Desktop/day/night and mobile layout, shared pause and browser errors were checked; the generated 28-page site passes its existing validation.


## Four-page structure (local, unpublished)

The primary content is split into Home, Projects, About and Contact in English, Ukrainian, Russian and Hebrew. Shared navigation marks the current destination. Theme choice and language switching preserve the destination page. Existing project detail/privacy/accessibility routes remain available, making 40 generated pages. Old home hashes for work/about/contact redirect to their new routes with the same language and theme. Other legacy project anchors continue to resolve to their cases.

Edit the home in `localization/index.en.html` and the new primary page fragments in `localization/pages/projects-index.en.html`, `about-index.en.html` and `contact-index.en.html`. The generator selects controllers by page feature: rooftop/clouds only on Home, desk only on Projects, bench only on About, and the enquiry controller only on Contact. The drone guide understands cross-page destinations. Service links pass a validated `service` query value to preselect the contact form.

Validation: 40-page checks pass for unique IDs, one H1, ARIA references, assets, cross-page anchors, canonical/hreflang/language destinations, sitemap and scene-controller ownership. Browser coverage includes 128 language/theme/width combinations with text 150%, high contrast and underlined links, plus normal-view checks and 24 additional RTL page/theme/width checks. Twelve legacy redirects, service selection, keyboard email-draft generation, language-page continuity, drone cross-page navigation and gallery Escape/focus return were checked. No email was sent. Screenshots are in the task outputs directory.

## Approved cartoon rooftop (5 November 2026, local)

The home hero now uses the approved clearer cartoon illustration, with a knee-over-knee pose and a larger figure seated on a building corner. The front and side of the roof continue to the bottom of the hero. The existing city background and clouds remain. Night clothes are charcoal; day clothes are ivory. Both optimized WebP files preserve alpha at 800 × 1200 pixels (155,188 / 187,310 bytes).

`rooftop-character.js` articulates the forearm and wrist through one canvas, using a traced arm silhouette so the face and hair stay fixed. A 3.6-second greeting starts after the character becomes visible, repeats after 18–26 seconds, and responds to mouse entry or touch with a nine-second cooldown. There are no gesture buttons. Shared motion pause, system reduced motion, offscreen state and hidden tabs stop the greeting; theme switches retain the current pose. A static image remains available if canvas or image loading fails. No libraries, analytics or storage were added.

Artwork was edited with the built-in imagegen tool. Night prompt: preserve the approved character identity, glasses, blonde curls, exact seated crossed-knee pose, waving hand, clothing and camera; simplify face, hair and shading into crisp professional comic outlines and readable cel shading, preserving adult proportions and alpha. Day prompt: preserve the approved cartoon geometry, face and pose; recolor clothing and shoes to ivory/light silver while retaining cyan and magenta details. Generated sources remain outside the public site; the project consumes the two optimized assets.

Validation for this update: all 40 static pages and JavaScript syntax; browser layout checks for all four home languages × two themes × widths 320/390/768/1440; additional Hebrew 150% text checks at 320/1440 in both themes. No horizontal overflow, actor clipping or text overlap was detected. Automatic/pointer greeting, theme switching and shared motion pause were checked; no browser JavaScript errors were reported. No publication was performed.

## Consistent faces in all character scenes

The Projects desk and About bench now use the same approved clean cartoon facial treatment as the rooftop: readable eyes, eyebrows, smile and cyan glasses, with larger outlined blonde curls. Both existing poses, furniture, day/night clothing palettes and movement controllers are retained. New assets are `assets/optimized/sofia-desk-reading-cartoon-day.webp`, `sofia-desk-reading-cartoon-night.webp`, `sofia-bench-cartoon-day.webp` and `sofia-bench-cartoon-night.webp`. All are 800 × 1200 with preserved alpha; prior versions remain available for rollback.

The built-in imagegen tool edited each existing day/night scene with the approved rooftop as a facial/style reference. Prompt set: update the head, face and hair to match the reference's clean comic outlines, readable blue-grey eyes and warm smile, cyan glasses and grouped blonde curls; preserve head scale/tilt, adult proportions, seated pose, hands, clothing palette, furniture, screen/tablet, shoes, framing and transparency; do not copy the rooftop pose or ledge. The generated PNGs remain outside the public site and are optimized into the four versioned WebP assets above.

The rooftop arm silhouette was tightened around the thumb: the previous boundary included the neighboring curl. Its controller cache version is now `cartoon-53`. The moving texture excludes that curl, and representative left/right wave frames were visually checked on the actual home page.

Validation: 40-page static checks pass. Browser checks passed for Projects/About in all four languages, both themes and widths 320/390/768/1440 (64 combinations): new art loaded, the correct theme reached the animation canvas and no horizontal overflow was detected. Day/night and animated frames were visually inspected. No changes were published.

## Project showcase refresh — 21 November 2026 (local)

The Projects overview now leads with two working public demonstrations: Life RPG and the CoverDesk insurance workspace. Commercial back-office experience remains anonymous. Cartograph and Mikhtav follow as engineering/product case studies. The overview has direct demo links, short scope descriptions and page anchors. FilmFinder and unconfigured storefront/placeholder repositories are not featured.

Life RPG's case now describes the React Native/Expo client, the persisted synchronization queue and .NET progression validation, with current sanctuary and reading-chapter captures. The Vercel demo is explicitly device-local; hosted authentication, cloud synchronization and AI services were not verified. CoverDesk is linked from the existing `/projects/insurance-api/` case and clearly identified as a fictional-data browser simulation that resets on refresh and does not call the .NET API. The backend source remains separate. Its existing retry/conflict example is retained.

Mikhtav has a new `/projects/mikhtav/` case in all four languages, including metadata, language-preserving links, gallery and sitemap. Its Vercel frontend was READY, but the public catalog displayed an API connection error during this review. No working-demo CTA is offered. Its explanation/checklist image is an explicitly dated 7 November capture; the case records the missing API and incomplete Ukrainian content. It makes no claim of personalized advice.

Evidence was read from the connected GitHub repositories, current Vercel project/deployment records, current local Cartograph source and the public demonstrations. New Life RPG/CoverDesk screenshots were captured on 21 November using fictional/demo state. New image files are in `assets/cases/`, named `*-2026-11.jpg`. No customer data or private work-project screenshots were used.

Validation: all 44 generated pages pass IDs/headings/ARIA, internal assets/anchors, canonical/hreflang/language-route and sitemap checks. New project copy is checked for translation coverage and explicit demo limitations. Browser checks cover 128 route/language/theme/width combinations (four affected routes, four languages, day/night, 320/390/768/1440 px), plus eight Hebrew 150% text checks. Gallery keyboard Tab/Shift+Tab/Escape and focus return passed. Changes were also mirrored into the separate animation review site, preserving its pending animation approval. This update does not publish or push the site.

## 22 November: roof material and foreground atmosphere

The home rooftop now has static material grain, panel seams, cap/contact shading and a darker side. Textured clouds wrap its sides and lower edge in the foreground and fade into the page; the face, raised hand and links remain uncovered. Day/night, RTL, visibility, shared pause and reduced motion are retained. The lightweight SVG mask and grain are in `assets/scenes/`. Project jump links now use the themed muted text color so they remain readable during the day.

The separate `../character-rig-review/site/` preview on port 8082 contains the new character layer controller, corrected raised-palm range, clean tablet/finger order, desk keyboard/mouse, timed and mouse/tap replays, coffee steam/leaves, and full-width day/night park/office backgrounds. These character/environments are not copied into this checkout pending motion review; no publication or push is included. Its archive and instructions are separate from this main-site archive.

The About heading was subsequently changed, with the user's selection, to “How I work / and what matters to me.” (Russian “Как я работаю / и что мне важно.”), without italic emphasis. Corresponding Ukrainian/Hebrew source translations were updated and all 44 pages rebuilt. In the separate animation review the flying leaves are now removed; the bench is 20% longer and the coffee cup has a detailed illustrated layer.

The user selected SM as the header/footer identity. Both source editions now use SM and a matching native SVG favicon, preserving full-name accessible labels. The top gradient reading-progress line is removed; `site-common.js` treats it as optional. `brand-refinement.css` adds a static gradient to the home H1 name, with darker day colors and high-contrast/forced-color/print fallbacks. The separate 8082 review also contains native-resolution cropped character layers, cleaner alpha edges, full held facial expression coverage and a coordinated rooftop head tilt/nod. Character changes remain in that review archive. No publication or push is included.


## Release — 23 November 2026

The approved layered characters are now integrated into this repository, superseding the preview-only notes above. Home uses the rooftop rig, Projects the office rig, and About the park/bench rig. Both themes use the native-resolution cropped asset bank `assets/character-rig/hq-20261122-v2/`. No unused preview bank, reference photographs or QA harness is included. Scene controllers load only on their owning routes; case pages do not load character rigs.

The contact form remains free and local: it validates the brief, displays a draft, and prepares a `mailto:` link to **sofia.museichuk@gmail.com**. The visitor must have a mail application configured and send the draft themselves; copying the brief is the fallback. No FormSubmit integration or test email was sent. No server-side delivery is claimed.

Validation commands (Python and Node, no package installation):

```powershell
python scripts/build-locales.py
python scripts/check-site.py
Get-ChildItem scripts/test-*.cjs,scripts/test-*.mjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE -ne 0) { throw "Test failed" } }
Get-ChildItem *.js,*.mjs | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { throw "Syntax failed" } }
git diff --check
```

Release validation: all 44 routes loaded directly without JavaScript errors; 128 primary-page combinations covered four languages, day/night and widths 320/390/768/1440; 32 further checks covered 150% text at 320/1440, including RTL. Gallery Tab/Shift+Tab/Escape and focus return, contact draft encoding/recipient/validation/copy fallback, opt-in preference storage, theme transfer, animation replay/pause/lifecycle and drone movement tests passed. Browser evidence and screenshots are retained outside the public repository in `../../outputs/release-2026-11-23/`. This is functional verification, not an accessibility certification or legal review; legal pages remain marked as drafts.

Publishing uses the existing GitHub Pages configuration: `main`, repository root, `.nojekyll`, https://sofia-muse.github.io/. Push normally after preserving upstream commits; do not force-push. Check the Pages build and public pages after pushing. Build the local backup with `python ../package-current-portfolio.py`.


## Personal logo A — 27 November 2026

The selected angular glasses and integrated curl replace SM in the shared header, footer and favicon on all 44 pages. The approved concept is redrawn as native SVG: `assets/brand/sofia-symbol.svg`, with a heavier small-size master in `assets/brand/favicon.svg`. Header/footer SVGs use `currentColor`; palette, forced-color and print rules are in `brand-refinement.css`. The mark stays unmirrored in RTL. Header links keep localized full-name accessible labels, while the decorative SVGs are hidden from assistive technology. The visible name accompanies the mark on wide screens; mobile uses the compact mark, with the full accessible name retained.

Checked the shared header in all four languages, both themes and widths 320/390/768/1440 (32 combinations): no horizontal overflow or header-control overlap. Also checked 150% text and high contrast, SVG structure, all 44 generated page links/metadata, and browser errors. Screenshots and check records are outside the repository in `../../outputs/logo-release-2026-11-27/`.


## Workplace fallback bounds — 2 December 2026

The desk scene now keeps its structural dimensions and fallback theme visibility in the core `cyber.css` base layer. `desk-reading.css` retains the optional layout/decorative rules. The figure is bounded to 300 px, its 2:3 stage contains both the static image and mounted rig, and the stage clips overflow. Core/desk stylesheet URLs were versioned to refresh cached copies.

Regression reproduced by omitting both optional desk and rig stylesheets: before the fix, a source image rendered at 1024 by 1536 and the containing figure grew to over 4700 px tall. After the fix, that same missing-stylesheet scenario stays 300 by 450. Checked 32 normal language/theme/width combinations plus eight missing-stylesheet theme/width cases at 320/390/768/1440. No overflow or JavaScript errors were observed. This reproduces a plausible failure mode from the reported screenshot; the exact stylesheet/network state of that earlier local session was unavailable. Evidence remains outside the public repository in `../../outputs/scene-bounds-2026-12-02/`.

## Project-first release — 2 December 2026

The overview now brings working projects above the decorative office scene, with shorter problem/contribution descriptions and direct next steps. Technical stacks remain inside cases. Cartograph, Insurance API, Mikhtav and the anonymous dashboard describe concrete engineering decisions without invented personal experiences or performance metrics. Life RPG keeps Sofia's confirmed personal reflection.

Life RPG and Cartograph include four-screen, visitor-controlled walkthroughs using real sample screenshots captured on 2 December. These are screenshot sequences, not videos or live API connections. Playback starts only on request, takes 20 seconds, and stops when hidden, offscreen, paused, or opening the gallery. Manual navigation remains available with reduced motion. Eight JPEGs total 505,909 bytes. Character rigs load near the viewport; the office figure is hidden on narrow screens.

Accessible HTML CV routes are available at `/cv/` and the three language-prefixed equivalents: 48 pages in total. The original PDF remains downloadable and unchanged; its tagging has not been repaired. The contact page offers a sample first message, retains the free mail-application workflow, warns before a language switch clears a draft, and carries only the selected service across languages. When scripts fail, disabled controls prevent default GET submission and direct email remains available. Draft text is not stored or added to navigation URLs. Malformed hash decoding is guarded. The rooftop contact link has a contrast-safe solid background.

Validation: all 48 generated pages pass the static site checker; all nine Node suites, JavaScript syntax checks and whitespace checks pass. Browser coverage includes 96 English route/theme/width combinations (320/390/768/1440), targeted Russian mobile and Hebrew RTL CV checks, language-switch cancel/accept behavior, walkthrough controls, gallery Escape/focus return, and the script-free contact fallback. A larger multilingual iframe run stalled in the browser tooling, so a complete fresh four-language/150% matrix is not claimed. Evidence is outside the public repository in `../../outputs/improvements-2026-12-02/`. Functional checks are not accessibility certification. Legal pages remain drafts.

### Projects layout correction

The compact floating office figure has been removed from the introduction. The same rig now occupies a separate 520 px office scene below the project list, with a floor-contact shadow and a 250 px mobile variant. Desktop cards share content rows through CSS subgrid, so headings, screenshots, scope notes and actions align without fixed text heights. Single-column layouts retain natural content height. Verified four languages at 320/768/1440 in day mode and 390 in night mode: no horizontal overflow, no figure in the intro, paired desktop screenshot positions equal. No new artwork or behavior controller was introduced.

### Keep the office figure in the introduction

Per Sofia's correction, the character remains in the original office introduction, enlarged from 112 to 300 px (220 px on mobile). The additional scene below the projects is removed. Shared card rows are retained, with an explicit single-column card grid to prevent legacy internal columns from placing the title beside the status.

## Furniture grounding — 6 December 2026

About and Projects keep their existing characters, poses, sizes and locations. `scene-grounding.js`, loaded only by the two scene entry points, registers the park paving/office floor against the actual furniture contacts. It accounts for the bench SVG's letterboxing and recalculates after responsive layout, translated heading height and font-size changes. It uses ResizeObserver and a single coalesced frame on layout changes, without an animation loop, storage or external libraries. Existing static backgrounds remain the fallback.

The bench's rear supports and front shoe now cast separate tight contact shadows plus a softer cast shadow. Office wheels, tabletop support and shoes have individual contact shadows; the old detached CSS ellipse was removed. Day shadows use a lighter opacity. Character motions and the rooftop scene are unchanged.

Validation: 48 generated pages pass the site checker; ten Node suites including the new layout-registration regression pass, with syntax and whitespace checks. Browser checks cover 64 distinct combinations (About/Projects, four languages, both themes, 320/390/768/1440 px) with no overflow and successful floor registration. Additional 150% text checks cover mobile About and Projects. Visual checks include the mobile night park, desktop RTL day park and day/night office. Evidence is outside the public repository in `../../outputs/grounding-2026-12-06/`.

## Blackout Shift — 6 December 2026

Blackout Shift is featured above the existing live demos and has its own `/projects/blackout-shift/` case in English, Ukrainian, Russian and Hebrew (52 pages total). Three actual public-demo screenshots show dispatch, Strategy Lab and a replay at minute four. The case describes the shared TypeScript simulation engine, React/Next.js interface, dispatch API and replayable command history. It explicitly identifies fictional incidents and offline advisor samples; no live-AI performance claim is made. The source repository remains private; only the public demo is linked.

Evidence: read the repository README, package manifest, simulation engine and API route. In the public demo, dispatching Crew 1 advanced the clock to minute one; Strategy Lab displayed ten incidents; its example opened the replay at minute four. No API-key calls or paid evaluations were run. Browser QA covers 32 page/language/theme/width combinations (overview/new case, four languages, day/night, 320/1440), with no horizontal overflow; gallery Escape and focus return pass. Static checks cover all 52 pages. New screenshot files total 316,265 bytes. Verification and a prepared English LinkedIn Projects description are outside the public repo in `../../outputs/blackout-2026-12-06/`.
