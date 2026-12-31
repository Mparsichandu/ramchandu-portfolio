export interface ArtworkDesignNote {
  whyColors: string;
  structure: string;
  intent: string;
  palette?: { hex: string; name: string }[];
  ratioNote: string;
}

export const ARTWORK_NOTES: Record<string, ArtworkDesignNote> = {
  // === CHROMATIC EDITIONS (21 Plates) ===
  'chro-poster-01': {
    whyColors:
      'Deep Prussian navy grounds the foreground surge while turquoise seafoam lifts motion toward the horizon. Muted crimson ridge bands warm the cool water plane without overpowering the cream paper sky.',
    structure:
      'Diagonal S-curve wave crests guide the eye from bottom-left across the calm bay directly toward the off-center peak, balancing heavy curved foreground mass against quiet upper negative space.',
    intent:
      'A Neo-Ukiyo-e poster study translating classic woodblock rhythm into clean flat digital vector layers for modern print walls.',
    palette: [
      { hex: '#0E3B5E', name: 'Abyss Navy' },
      { hex: '#2FA4A9', name: 'Seafoam Teal' },
      { hex: '#C94456', name: 'Ridge Crimson' },
      { hex: '#F4E9D5', name: 'Washi Cream' },
    ],
    ratioNote: '3:4 Vertical Print',
  },
  'chro-poster-02': {
    whyColors:
      'Antique bronze-umber framing creates sacred warmth so luminous turquoise rays and solar marigold petals pop cleanly like inlaid enamel jewelry.',
    structure:
      'Strict bilateral symmetry anchors the serene face along the central axis. Radiating feather tiers and filigree collars expand outward in concentric rhythmic arcs.',
    intent:
      'Folk-inspired guardian emblem crafted to explore ornate ornamental hierarchy that remains instantly recognizable even at thumbnail scale.',
    palette: [
      { hex: '#1393A2', name: 'Enamel Teal' },
      { hex: '#F0B429', name: 'Solar Gold' },
      { hex: '#D64032', name: 'Vermilion' },
      { hex: '#5C3C22', name: 'Bronze Umber' },
    ],
    ratioNote: '3:4 Vertical Print',
  },
  'chro-poster-03': {
    whyColors:
      'Electric magenta and acid lime inject high-energy pop contrast while cobalt-blue shadows anchor facial planes so hard geometric edges read clearly as human form.',
    structure:
      'Triangulated WPAP-style polygon facets map cheek highlights, gaze vectors, and hair flow along crisp 45° and 60° construction angles without soft gradients.',
    intent:
      'Portrait poster exploring how pure hue temperature shifts replace traditional shading to convey emotion and light direction.',
    palette: [
      { hex: '#E91E7C', name: 'Pop Magenta' },
      { hex: '#2B4C9B', name: 'Shadow Cobalt' },
      { hex: '#F4A623', name: 'Amber Ray' },
      { hex: '#B8E946', name: 'Volt Lime' },
    ],
    ratioNote: '3:4 Vertical Print',
  },
  'chro-poster-04': {
    whyColors:
      'Sun-baked terracotta and ochre echo Mediterranean plaster, cooled instantly by deep botanical emerald palms and slate pool reflections for restful visual equilibrium.',
    structure:
      'Layered architectural arches frame the horizon sun in a centered nested doorway. Diagonal pool steps pull depth inward while curved fronds soften rigid Bauhaus geometry.',
    intent:
      'Mid-century risograph study evoking calm courtyard stillness, architectural proportion, and warm late-afternoon light.',
    palette: [
      { hex: '#DA6A4B', name: 'Terracotta' },
      { hex: '#276B59', name: 'Palm Emerald' },
      { hex: '#2A5C8A', name: 'Pool Slate' },
      { hex: '#F3B44B', name: 'Sun Ochre' },
    ],
    ratioNote: '3:4 Vertical Print',
  },
  'chro-poster-05': {
    whyColors:
      'Midnight indigo serves as an acoustic void so acid-lime soundbars, cyan rings, and coral pulse accents vibrate with stage-light energy and crisp legibility.',
    structure:
      'Concentric vinyl rings radiate outward around centered studio headphones, crossed horizontally by symmetric equalizer waveforms that stabilize the composition.',
    intent:
      'Synth-wave music poster pairing tactile analog nostalgia with sharp digital UI rhythm and neon contrast.',
    palette: [
      { hex: '#1E1848', name: 'Midnight Indigo' },
      { hex: '#C7FF3E', name: 'Acid Lime' },
      { hex: '#FF6B78', name: 'Coral Pulse' },
      { hex: '#38D4D6', name: 'Synth Cyan' },
    ],
    ratioNote: '3:4 Vertical Print',
  },
  'chro-laptop-01': {
    whyColors:
      'Matte obsidian base minimizes desktop eye strain and leaves room for bright taskbar icons, while cyan, magenta, and lime prism crests deliver vivid focal energy.',
    structure:
      'Low-slung horizontal wave ribbons sweep across the lower third, keeping the top half open and clean for uncluttered desktop workspace layout.',
    intent:
      'Original 16:9 widescreen wallpaper translating faceted prism geometry into an atmospheric, glare-free studio backdrop.',
    palette: [
      { hex: '#0A0B0D', name: 'Matte Obsidian' },
      { hex: '#E91E7C', name: 'Prism Pink' },
      { hex: '#00A8B5', name: 'Laser Cyan' },
      { hex: '#C7FF3E', name: 'Edge Lime' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-laptop-02': {
    whyColors:
      'Soft sage-mist sky transitions calmly down into warm dusk terracotta dunes and twilight violet shadows, creating gentle color harmony for long working hours.',
    structure:
      'Rule-of-thirds pavilion silhouette sits on the crisp dune ridge horizon line while sweeping layered sand contours create tranquil wide-angle depth.',
    intent:
      'Minimalist architectural wallpaper inspired by risograph dust grain and quiet desert sanctuaries at golden hour.',
    palette: [
      { hex: '#C86B47', name: 'Dune Rust' },
      { hex: '#F2B857', name: 'Golden Mist' },
      { hex: '#D9E5DF', name: 'Sage Sky' },
      { hex: '#2E2B43', name: 'Dusk Violet' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-laptop-03': {
    whyColors:
      'Expanding the wave edition into deep marine blues enhances peripheral calm on wide monitors while preserving crisp seafoam contrast across the center crest.',
    structure:
      'Adapted from vertical 3:4 proportions into a cinematic centered frame with balanced horizontal breathing room flanking the curling peak.',
    intent:
      'Widescreen monitor adaptation keeping poster drama legible alongside open toolbars, docks, and multi-window workflows.',
    palette: [
      { hex: '#091F30', name: 'Deep Marine' },
      { hex: '#2FA4A9', name: 'Crest Teal' },
      { hex: '#C94456', name: 'Horizon Red' },
      { hex: '#F4E9D5', name: 'Paper Foam' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-laptop-04': {
    whyColors:
      'Dark roasted-bronze backdrop lets glowing amber halos and teal mask geometry hold focal prominence without washing out across high-brightness IPS displays.',
    structure:
      'Radial sunburst crown rises centrally out of a vertical tonal spine, keeping dark peripheral margins quiet and balanced across 1920×1080.',
    intent:
      'Collector widescreen plate turning folk symmetry into a rich contemplative desktop centerpiece.',
    palette: [
      { hex: '#2D1C10', name: 'Roasted Bronze' },
      { hex: '#1393A2', name: 'Spirit Teal' },
      { hex: '#F0B429', name: 'Halo Gold' },
      { hex: '#D64032', name: 'Clay Red' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-laptop-05': {
    whyColors:
      'Cool twilight slate shadows temper warm terracotta walls and glowing sun reflections so the scene feels serene during both daylight and evening coding sessions.',
    structure:
      'Framed architectural archway creates a clear inner window over the water stairs, pairing geometric vertical columns with sweeping palm diagonals.',
    intent:
      'Desktop atmosphere edition evoking warm courtyard refuge re-proportioned cleanly for horizontal display ratios.',
    palette: [
      { hex: '#1B3545', name: 'Twilight Slate' },
      { hex: '#DA6A4B', name: 'Arch Clay' },
      { hex: '#276B59', name: 'Deep Palm' },
      { hex: '#F3B44B', name: 'Dusk Amber' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-laptop-06': {
    whyColors:
      'Neutral charcoal studio surface unifies all five disparate poster palettes—letting magenta, teal, gold, and lime converse harmoniously without clashing.',
    structure:
      'Fanned overlapping deck layout establishes depth through layered contact shadows and staggered rotation angles along a calm bottom horizon.',
    intent:
      'Anthology desk wallpaper presenting the entire Chromatic Editions series together as a curated visual archive.',
    palette: [
      { hex: '#141512', name: 'Studio Slate' },
      { hex: '#C7FF3E', name: 'Signal Lime' },
      { hex: '#E91E7C', name: 'Pop Magenta' },
      { hex: '#2FA4A9', name: 'Wave Teal' },
    ],
    ratioNote: '16:9 Desktop Edition',
  },
  'chro-phone-01': {
    whyColors:
      'Pure pitch-black top sky saves OLED battery and guarantees effortless white lockscreen clock readability above glowing prism-pink and cyan crests.',
    structure:
      'Bottom-heavy vertical cascade directs thumb-zone color density downward while reserving the upper 35% strictly for clean time/widget legibility.',
    intent:
      'Full-bleed mobile wallpaper engineered around real OS lockscreen ergonomics as well as geometric art impact.',
    palette: [
      { hex: '#0A0B0D', name: 'OLED Black' },
      { hex: '#E91E7C', name: 'Prism Pink' },
      { hex: '#00A8B5', name: 'Cyan Crest' },
      { hex: '#C7FF3E', name: 'Accent Lime' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-phone-02': {
    whyColors:
      'Airy sage-ivory upper sky keeps daylight contrast calm and legible beneath dark or frosted notifications, balanced by warm terracotta sand below.',
    structure:
      'Tall vertical sky breathing space guides eyes naturally down overlapping dune curves toward the solitary sunlit sanctuary pavilion.',
    intent:
      'Calm morning phone lockscreen balancing minimal geometric poetry with effortless glanceable clock hierarchy.',
    palette: [
      { hex: '#D9E5DF', name: 'Morning Sage' },
      { hex: '#F2B857', name: 'Sun Disc' },
      { hex: '#C86B47', name: 'Terracotta' },
      { hex: '#2E2B43', name: 'Ridge Dusk' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-phone-03': {
    whyColors:
      'Deep navy-indigo gradient dims the top zone naturally behind crisp white numerals while preserving luminous seafoam wave energy in the center.',
    structure:
      'Centered vertical poster crop tucked comfortably below the notification area, anchored by continuous dark tonal edges.',
    intent:
      'Mobile lockscreen adaptation bringing classic wave layering cleanly into tall handheld aspect ratios.',
    palette: [
      { hex: '#0A2234', name: 'Night Navy' },
      { hex: '#2FA4A9', name: 'Surf Teal' },
      { hex: '#C94456', name: 'Ridge Red' },
      { hex: '#F4E9D5', name: 'Cream Crest' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-phone-04': {
    whyColors:
      'Rich espresso umber creates dark moody edges while glowing teal rays and golden halo rings radiate warmly at natural eye level.',
    structure:
      'Strict vertical centering aligns the guardian face directly beneath the clock zone so widgets never obscure facial symmetry.',
    intent:
      'Handheld folk emblem edition balancing ornate visual detail with quiet OLED peripheral framing.',
    palette: [
      { hex: '#24170C', name: 'Dark Espresso' },
      { hex: '#1393A2', name: 'Folk Teal' },
      { hex: '#F0B429', name: 'Solar Gold' },
      { hex: '#D64032', name: 'Vermilion' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-phone-05': {
    whyColors:
      'Plum-violet vertical depth softens neon magenta, amber, and lime polygon shards so the lockscreen feels punchy without harsh glare.',
    structure:
      'Tight shoulder-up crop maintains immediate eye contact right at center screen, framed cleanly inside tall 9:16 boundaries.',
    intent:
      'Pop-art mobile portrait built for expressive color presence and fast visual recognition.',
    palette: [
      { hex: '#1F163B', name: 'Plum Void' },
      { hex: '#E91E7C', name: 'Neon Pink' },
      { hex: '#F4A623', name: 'Amber Facet' },
      { hex: '#B8E946', name: 'Acid Lime' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-phone-06': {
    whyColors:
      'Midnight indigo background lets glowing lime equalizers and coral vinyl accents shine crisply as if illuminated on an audio deck.',
    structure:
      'Circular disc sits centrally beneath the lockscreen status bar while vertical wave reflections fill the lower half rhythmically.',
    intent:
      'Music-inspired phone wallpaper harmonizing dark-mode battery efficiency with energetic neon accents.',
    palette: [
      { hex: '#0F0C29', name: 'Deep Indigo' },
      { hex: '#C7FF3E', name: 'Volt Lime' },
      { hex: '#FF6B78', name: 'Coral Wave' },
      { hex: '#38D4D6', name: 'Aqua Ring' },
    ],
    ratioNote: '9:16 Mobile Lockscreen',
  },
  'chro-square-01': {
    whyColors:
      'High-saturation magenta, teal, lime, and amber play off each other cleanly against warm dark ink edges for unmistakable graphic punch.',
    structure:
      'Compact 1:1 gallery crop intensifies diagonal facet intersections right inside the square frame, ideal for album sleeves or framed prints.',
    intent:
      'Collector archival square print showcasing bold color-theory contrast stripped down to pure geometry.',
    palette: [
      { hex: '#E91E7C', name: 'Magenta' },
      { hex: '#2FA4A9', name: 'Cerulean' },
      { hex: '#C7FF3E', name: 'Signal Lime' },
      { hex: '#F4A623', name: 'Gold' },
    ],
    ratioNote: '1:1 Archival Print',
  },
  'chro-square-02': {
    whyColors:
      'Muted terracotta, pine green, and calm slate blue reproduce timeless mineral-ink risograph tones that age warmly on paper.',
    structure:
      'Balanced square archway places water reflections along the lower third and sunlit plaster columns straight up the central axis.',
    intent:
      'Small-format print edition evoking tactile stationery craft and quiet geometric serenity.',
    palette: [
      { hex: '#DA6A4B', name: 'Riso Clay' },
      { hex: '#276B59', name: 'Pine Ink' },
      { hex: '#2A5C8A', name: 'Water Blue' },
      { hex: '#F3B44B', name: 'Warm Ochre' },
    ],
    ratioNote: '1:1 Archival Print',
  },
  'chro-square-03': {
    whyColors:
      'Earth-toned umber grounds the bright mineral teal and solar marigold accents so decorative motifs stay cohesive instead of noisy.',
    structure:
      'Centered radial composition scales naturally into a square collector frame, drawing focus instantly to the calm facial expression.',
    intent:
      'Limited square edition celebrating symmetry, ornamental density, and jewel-tone pigment balance.',
    palette: [
      { hex: '#1393A2', name: 'Mineral Teal' },
      { hex: '#F0B429', name: 'Marigold' },
      { hex: '#D64032', name: 'Cinnabar' },
      { hex: '#5C3C22', name: 'Raw Umber' },
    ],
    ratioNote: '1:1 Archival Print',
  },
  'chro-square-04': {
    whyColors:
      'Deep indigo-violet frames sharp lime highlights and coral glows like glowing silkscreen inks printed under gallery spotlights.',
    structure:
      'Square vinyl-sleeve geometry mirrors real 12-inch record proportions, balancing symmetric audio rings with tilted energetic wave peaks.',
    intent:
      'Music-culture square print bridging UI equalizer visualizers with tangible vinyl-sleeve artwork.',
    palette: [
      { hex: '#1E1848', name: 'Vinyl Indigo' },
      { hex: '#C7FF3E', name: 'Neon Lime' },
      { hex: '#FF6B78', name: 'Coral Glow' },
      { hex: '#38D4D6', name: 'Cyan Tone' },
    ],
    ratioNote: '1:1 Archival Print',
  },

  // === INK PORTRAITS (11 Plates — Monochrome Contrast Studies) ===
  'ink-01': {
    whyColors:
      'Pure binary black-and-white eliminates hue distraction so emotional weight depends solely on crisp ink mass vs clean negative space. Signal-lime micro-accents tie metadata into the portfolio system.',
    structure:
      'Three-quarter bust anchored by heavy dark wavy hair and tailored jacket silhouette; fine white lapel lines carve shoulder structure cleanly.',
    intent:
      'Original reference plate establishing the brush weight, eye simplicity, and dramatic editorial restraint across the entire Ink Portraits monograph.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-02': {
    whyColors:
      'High-contrast sumi ink mimics classic woodcut drafting—bold solid hair & tee ground the portrait so open white facial planes immediately draw focus to the eyes.',
    structure:
      'Thick geometric eyeglasses frames create the central anchor, flanked by directional brush hatching along stubble, collar, and windswept hair.',
    intent:
      'Self-inspired designer bust celebrating clarity of line, expressive eyebrows, and approachable minimal character craft.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-03': {
    whyColors:
      'Solid matte-ink shadows emphasize streetwear silhouette shapes while stark untouched highlights keep drawstrings, brim edges, and gaze instantly readable.',
    structure:
      'Curved cap brim creates a strong horizontal visor framing the upper third, supported below by broad relaxed hoodie folds.',
    intent:
      'Contemporary character exploration testing how minimal line economy communicates casual attitude without gray halftones.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-04': {
    whyColors:
      'Unbroken obsidian hair masses contrasted against luminous untouched skin demonstrate pure figure-ground separation—zero mid-gray muddiness in either light or inverted dark mode.',
    structure:
      'Expressive looping curls break symmetrically around the contour edge, creating lively organic movement around a calm poised gaze.',
    intent:
      'Contour-rhythm study proving bold organic mass can stay airy, graceful, and razor-sharp at every viewing scale.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-05': {
    whyColors:
      'Crisp graphic contrast echoes vinyl cover illustrations; clean negative-space gaps separate dark ear-cups cleanly from hair volume.',
    structure:
      'Strong vertical headphone arc frames the skull top while relaxed collar lines anchor the lower composition into a balanced triangle.',
    intent:
      'A tribute to deep creative focus and music-driven design sessions translated into minimal monochrome linework.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-06': {
    whyColors:
      'Sharp alternating white-on-black seam cuts highlight tailoring craft using pure binary ink—looking equally striking as Chalk on Obsidian or Ink on Paper.',
    structure:
      'Crisp diagonal lapel chevrons lead upward directly to the chin and calm eyes, creating dignified vertical posture and quiet confidence.',
    intent:
      'Editorial fashion portrait focused on razor-clean geometric garment lines balanced by soft human facial proportions.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-07': {
    whyColors:
      'Minimalist ink allocation lets a few decisive brush strokes carry the entire coiffure and trench collar, maximizing dramatic quiet space.',
    structure:
      'Clean angular bob frames the jawline like architectural brackets while upright coat lapels stabilize the lower third cleanly.',
    intent:
      'Silhouette-economy experiment exploring how little ink is required to build vivid personality and poise.',
    ratioNote: '1:1 Monochrome Study',
  },
  'ink-08': {
    whyColors:
      'Pure black-and-white stripes echo our hero puppy’s knit sweater without needing pigment—letting bright catchlights inside the eyes steal total focus.',
    structure:
      'Floppy ink-filled ears frame the gentle snout symmetrically while curved horizontal turtleneck stripes wrap 3D torso volume cleanly.',
    intent:
      'Playful companion portrait bringing warmth, charm, and lighthearted storytelling into an otherwise sharp editorial series.',
    ratioNote: '1:1 Companion Study',
  },
  'ink-09': {
    whyColors:
      'Plush solid-black fur coat creates serene weight balanced by delicate open-line botanical leaves—proving crisp monochrome can feel whisper-soft.',
    structure:
      'Tight sleeping spiral encloses paws, tail, and closed eyes into one peaceful circle, echoed above by sweeping fern and monstera arcs.',
    intent:
      'Restful botanical pet plate crafted to introduce organic stillness and cozy visual pacing between sharp character busts.',
    ratioNote: '1:1 Botanical Pet Study',
  },
  'ink-10': {
    whyColors:
      'Traditional woodblock black mask and crisp white cheek markings naturally mimic a Shiba’s coat, giving high-impact contrast with zero artificial shading.',
    structure:
      'Alert pointed ears form strong upward diagonals while broad layered chest ruff anchors the slightly tilted curious expression.',
    intent:
      'Expressive animal study capturing warmth, loyalty, and alert energy using tightly controlled brush-stroke taper.',
    ratioNote: '1:1 Fauna Study',
  },
  'ink-11': {
    whyColors:
      'Bold solid-ink lower ruff and curling tail establish grounding drama while clean untouched white fur keeps the serene snout and alert eyes luminous.',
    structure:
      'Graceful botanical twig crescent hugs the left curve while the sweeping fox tail closes the right arc into an organic emblem.',
    intent:
      'Closing woodland plate uniting crisp portrait geometry with delicate nature storytelling to complete the monochrome anthology.',
    ratioNote: '1:1 Woodland Study',
  },
};
