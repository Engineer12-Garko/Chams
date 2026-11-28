# Design tokens extracted from Charmsapp.fig

The source file is a Figma export (`canvas.fig` inside the `.fig` zip). It was decoded, not traced from the thumbnail.

## Decode method

| Step    | Detail                                                                        |
| ------- | ----------------------------------------------------------------------------- |
| Prelude | `fig-kiwi`, format version `106` (uint32 LE at offset 8)                      |
| Chunk 0 | 31,110 bytes, raw deflate, Kiwi binary schema (675 definitions)               |
| Chunk 1 | 123,213 bytes, zstd (`28 b5 2f fd`), Kiwi message                             |
| Decoder | `kiwi-schema` `decodeBinarySchema` + `compileSchema`, `fzstd` for the message |
| Result  | 379 `nodeChanges`, 597 blobs                                                  |

`fillGeometry` command blobs use the usual opcode stream: `0` close, `1` moveTo, `2` lineTo, `3` quadTo, `4` cubicTo, with little-endian float32 coordinates. Corner radii below are measured from those cubics (the inset of the first corner), not guessed.

Page 2 in the file is empty. An internal canvas holds early swatches that the screens do not use. Screen paints are the source of truth.

## Frame

Every mobile screen frame is **412 × 917**. Farmer sign-up was drawn on a nested 390 × 980 frame (`farmer_1_details`) placed inside the 412 frame. The app preserves this compact phone layout at mobile widths; desktop breakpoints expand the same content into wider layouts. Copy, order, and colours stay as drawn.

## Colour

Used on the screens:

| Token         | Hex       | Where                                         |
| ------------- | --------- | --------------------------------------------- |
| `bg`          | `#f4f6f1` | Screen background                             |
| `hero`        | `#1f5d3a` | Welcome hero, primary buttons, selected chips |
| `hero-mid`    | `#2e7a4f` | Welcome field lines, verified pill            |
| `gold`        | `#e8b931` | Sun mark, review-in-progress dot              |
| `text`        | `#17251c` | Headings, labels, chip text                   |
| `muted`       | `#66736a` | Supporting copy                               |
| `placeholder` | `#8c978f` | Input placeholders                            |
| `surface`     | `#ffffff` | Cards, inputs                                 |
| `line`        | `#d3dacf` | 1.5px strokes, idle progress                  |
| `soft`        | `#eaf2ec` | Icon wells, info panel, selected document row |
| `photo`       | `#dce6dd` | Farm photo tiles                              |
| `note`        | `#fff6d8` | “We will text you” banner                     |
| `track`       | `#e4eae1` | Farmer/Buyer segmented control track          |

Internal swatches, not used by the screens: Primary Green `#2e7d32`, Border Grey `#d9d9d9`, Text Dark `#1b1b1b`, Background Light `#f1f8e9`.

## Type

Family: **DM Sans**. The file labels the regular face `DM Sans/9pt Regular`; that is Regular, not a 9pt size. Letter-spacing is 0. Text-box height divided by font size is about 1.4, so line-height is 1.4.

| Role                       | Weight          | Size |
| -------------------------- | --------------- | ---- |
| Welcome headline           | Bold            | 28   |
| Submitted title            | Bold            | 26   |
| Section title              | Bold            | 22   |
| Wordmark                   | Bold            | 20   |
| Nav title, role card title | Bold            | 17   |
| Button, farm name          | Bold            | 16   |
| Body, placeholder, link    | Regular or Bold | 14   |
| Label, card subtitle       | Bold or Regular | 13   |
| Helper                     | Regular         | 12   |
| Required / Optional        | Bold            | 11   |
| Status time                | Bold            | 13   |

## Geometry

Measured from path blobs:

| Control          | Size on the 412 frame | Radius                  |
| ---------------- | --------------------- | ----------------------- |
| Horizontal inset | 21.13                 | —                       |
| Content width    | 369.74                | —                       |
| Text field       | 369.74 × 52.15        | 13                      |
| Primary button   | 369.74 × 56.5         | 15                      |
| Role card        | 369.74 × 95.61        | 17                      |
| OTP cell         | 52.82 × 65.19         | 13                      |
| Info panel       | 369.74 × 60.84        | 13                      |
| Checkbox         | 23.24 × 23.9          | 6.5                     |
| Photo tile       | 116.21 × 98.89        | 11                      |
| Welcome hero     | 412 × 461.76          | 27 on the lower corners |
| Profile header   | 412 × 254.72          | square bottom           |
| Produce chip     | height 32–35          | pill (fully rounded)    |
| Progress segment | height 4.5–5          | pill                    |
| Stroke           | 1.5 (icons 2)         | —                       |

Farmer-details inputs on the nested 390 frame are 350 × 48, radius 10. The implementation uses the 412-frame field (height 52, radius 13) everywhere so the product has one control.

## Screens decoded

| Frame name       | Purpose                                               |
| ---------------- | ----------------------------------------------------- |
| Welcome          | Role choice and log-in link                           |
| Create account   | Phone, role, passwords, terms, Send code              |
| login 1          | Welcome back, phone, password, Forgot password?       |
| verify code      | 6-digit code, 0:45 resend, Wrong number?              |
| Farmer details   | Name, phone, email, farm, about, produce, note        |
| farmer documents | Five document slots, photos, video, Submit for review |
| submitted        | Timeline, 1 to 2 working days, Preview, Back to home  |
| farmer profile   | Billy Haruna, Billy Fields, Katsina                   |
| Buyer details    | Identity, addresses, buyer type, product chips        |
