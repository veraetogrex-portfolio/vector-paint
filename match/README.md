# VECTOR Paint — Paint Match: Compare, Lighting, Saved samples & Order

**Watch the same paint change under two lights.**

![VECTOR Paint — Paint Match: Compare, Lighting, Saved samples & Order preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-paint/match](https://veraetogrex-portfolio.github.io/vector-paint/match/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/vector-paint/match/mockup/vector-paint-match.html)

An interactive desktop paint colour studio: a split line that shows one paint on a room photo under a warm lamp and daylight, light presets that relight the whole room with the shade and ΔE, saved samples with the chosen light and ordering a real paint card. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- The app opens on Compare for Mina Park: one photo of the living room at 14 Elm Row, the back wall painted Clay 24. A line splits it — on the left the room under a 2700 K warm lamp, on the right the same room in 5000 K daylight.
- Drag the line (or focus its knob and use the arrow keys, Home and End): the warm side spreads over the wall, past the door and over both trims, and the cards below read #BF7144 against #9E7865, ΔE 26.1.
- Open Lighting: the whole room is shown in one light at a time. Daylight, Neutral 4000 K and Warm lamp relight the photo, the mark rides the Kelvin bar, and the inspector shows the shade the wall takes and its ΔE against daylight, with the door trim, the linen chair and the walnut shelf beside it.
- Click Save sample: a Clay 24 · Warm lamp card (named after the light you picked) takes the first place in Saved samples, the earlier samples move along and the Saved samples counter goes 3 → 4. Saving again replaces your card.
- Click Order a sample on the new card: the order page opens with the paint card in your light. Order it and the button reads Sample ordered · Dec 22, a large ✓ Ordered says the real paint card arrives Tue, Dec 22, and the Order counter goes 1 → 2.

## Use it

Three files and a folder of photos, no build step, no dependencies:

```
index.html   markup: four sections in one app shell
style.css    styles and motion
script.js    logic: split line, light presets, saved samples, order
assets/      room photos in three lights and a portrait
```

Download the repo and open `match/index.html`, or copy `match/` into your project.

## License

MIT
