# How to generate the hand-drawn portraits for board members

The governance board members need to have their portraits on the Asterinas website. Instead of using real photos, the website adopts a hand-drawn style. Using this following prompt with ChatGPT to generate the hand-drawn portraits.

```md
Transform an input, photographic portrait into an elegant, hand-drawn editorial portrait, drawing inspiration from the official Nobel Prize laureate portrait illustrations (see an example [here](https://spectrum.ieee.org/media-library/a-line-drawing-with-portraits-of-two-men.jpg?id=53805880&width=2400&height=1600)).

**Artistic style**
- Sophisticated, minimalist pen-and-ink illustration.
- Expressive yet precise hand-drawn contours, delicate linework, and controlled cross-hatching.
- Use variations in stroke thickness and density to convey facial structure, depth, light, and shadow.
- Achieve a timeless, intellectual, and dignified aesthetic.
- Retain subtle organic imperfections characteristic of traditional hand drawing rather than mechanical vector illustration.

**Facial likeness**
- Faithfully preserve the person's identity, facial proportions, distinctive features, hairstyle, age, and expression.
- Maintain realistic human anatomy while simplifying photographic details into artistic strokes.
- Do not exaggerate or caricature facial features.

**Color palette**
- Primary and only ink color: vivid royal blue (#1937FF).
- Background: pure white (#FFFFFF).
- Create tonal variations through line density, hatching, and negative space.
- No black ink, gold accents, additional colors, or gradients.

**Composition**
- Square canvas with a 1:1 aspect ratio, 512 × 512 pixels.
- Centered head-and-shoulders portrait.
- Generous white space around the subject.
- Let the lower shoulders gradually dissolve into sparse, unfinished ink strokes.
- Clean, uninterrupted white background.

**Quality and constraints**
- Publication-quality illustration suitable for a prestigious academic award, researcher profile, or institutional website.
- Crisp, finely crafted strokes with strong visual clarity.
- No photographic textures, cartoon effects, 3D rendering, decorative elements, text, borders, or watermarks.

The final result should feel like a commissioned portrait of a distinguished scholar, balancing recognizable photographic likeness with the artistic sophistication of traditional ink illustration.
```

## Putting a portrait on the website

The website shows each portrait at 512 × 512 pixels at most, so a larger
drawing is wasted bytes. `export.py`, next to this file, turns a generated
drawing into the file the website uses. It crops the drawing to a square,
resizes it to 512 × 512 and makes the white paper transparent, so the
drawing sits straight on a light page; on a dark page the website puts a
light card behind it.

1. Generate the drawing with the prompt above.
2. Export it. Name the file after the person, given name first, in
   lowercase with hyphens. The script needs Pillow (`pip install pillow`).

   ```sh
   python3 tools/portraits/export.py drawing.png assets/portraits/tao-wei.webp
   ```

3. Point the person's entry in `_data/board.yml` at the file
   (`portrait: tao-wei.webp`).

