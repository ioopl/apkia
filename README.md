# Apkia
A repo for Apkia Website currently hosted on Softsys . /apkia

# How can I run this website locally and test the preview on like localhost
Since this is a static HTML/CSS/JS site, you don't need a build step—any lightweight local HTTP server works. Run one of these from the project root (/Users/uhs/workspace/apkia):

Option 1: Python (built into macOS)
cd /Users/uhs/workspace/apkia
python3 -m http.server 8080

Then open http://localhost:8080 in your browser.

(Or use port 8765 if you want to refresh the tab you already have open: python3 -m http.server 8765)


Option 2: Node.js (npx serve)
cd /Users/uhs/workspace/apkia
npx serve -l 8080
Note: Avoid opening index.html directly via file://, because /principles/, /about/, and /team/ use clean folder URLs (principles/, about/, team/) that rely on an HTTP server to resolve index.html automatically.

Press Ctrl + C in the terminal when you want to stop the server.

# How to Customize Menu Sections

Open `nav.js` and edit the `MENU_SECTIONS` array—add, remove, rename, or reorder links or dropdown children in that single location and every page updates automatically.

# How `apkia_logo.png` Is Generated (Red & Black Palette)

Instead of upscaling the original 32x32 `meta.png` (which would look blurry and used Meta's purple/blue colors), `apkia_logo.png` is generated directly as a crisp, anti-aliased `1024x1024` RGBA PNG using Python's built-in libraries (`math`, `struct`, `zlib`—no external packages required).

### Process Overview
1. **Sample Brand Colors**: Read the exact dominant RGB values from `Apkia-Alif-512X512.png` by decompressing its PNG `IDAT` stream:
   - **Apkia Red**: `(250, 3, 3)` (`#fa0303`)
   - **Apkia Black**: `(3, 2, 2)` (`#030202`)
2. **Define Geometry**: Place 7 radial ellipses evenly around the center `(SIZE/2, SIZE/2)` (`2*pi / 7` apart, starting at `-1.29` radians). Petals on the left (`x < center`) use **Apkia Black** and petals on the right (`x >= center`) use **Apkia Red**, matching the left-black / right-red signature of `Apkia-Alif-512X512.png`.
3. **Render with Signed-Distance Anti-Aliasing**: For each pixel `(x, y)`, compute the normalized ellipse distance and feather the boundary over `1.5px` so edges stay smooth at any resolution (`512`, `1024`, etc.).
4. **Encode PNG**: Pack the `IHDR`, zlib-compressed `IDAT`, and `IEND` chunks into `apkia_logo.png`.

### Regenerate `apkia_logo.png` (at `1024x1024` or `512x512`)
Run this from `/Users/uhs/workspace/apkia` (change `SIZE = 1024` to `512` if you prefer `512x512`):

```bash
python3 -c '
import math, struct, zlib

SIZE = 1024                  # Set to 512 or 1024
CX = CY = SIZE / 2.0
RING_RADIUS = SIZE * 0.285
RADIAL_A = SIZE * 0.132      # half-length along radial axis
TANGENTIAL_B = SIZE * 0.092  # half-width across petal
COUNT = 7
START_ANGLE = -1.29

RED = (250, 3, 3)            # from Apkia-Alif-512X512.png
BLACK = (3, 2, 2)            # from Apkia-Alif-512X512.png

petals = []
for i in range(COUNT):
    ang = START_ANGLE + i * (2.0 * math.pi / COUNT)
    px = CX + RING_RADIUS * math.cos(ang)
    py = CY + RING_RADIUS * math.sin(ang)
    color = RED if px >= CX - 1.0 else BLACK
    petals.append((px, py, math.cos(ang), math.sin(ang), color))

raw = bytearray()
inv_a2 = 1.0 / (RADIAL_A * RADIAL_A)
inv_b2 = 1.0 / (TANGENTIAL_B * TANGENTIAL_B)
aa_width = 1.5

for y in range(SIZE):
    raw.append(0)
    for x in range(SIZE):
        px_x, px_y = x + 0.5, y + 0.5
        best_alpha, best_color = 0, BLACK
        for cx, cy, ca, sa, color in petals:
            dx, dy = px_x - cx, px_y - cy
            if abs(dx) > RADIAL_A + 4 or abs(dy) > RADIAL_A + 4:
                continue
            u = dx * ca + dy * sa
            v = -dx * sa + dy * ca
            f = u * u * inv_a2 + v * v * inv_b2
            if f <= 1.25:
                grad = math.hypot(2.0 * u * inv_a2, 2.0 * v * inv_b2) or 1.0
                sd = (f - 1.0) / grad
                if sd <= -aa_width * 0.5:
                    a = 255
                elif sd >= aa_width * 0.5:
                    a = 0
                else:
                    a = int(round(255 * (0.5 - sd / aa_width)))
                if a > best_alpha:
                    best_alpha, best_color = a, color
        raw.extend((0, 0, 0, 0) if best_alpha == 0 else (*best_color, best_alpha))

def chunk(tag, payload):
    return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", zlib.crc32(tag + payload) & 0xffffffff)

ihdr = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0)
png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 6)) + chunk(b"IEND", b"")
with open("apkia_logo.png", "wb") as f:
    f.write(png)
'
```

### Regenerate `apkia_logo.svg`
Using the exact same ellipse geometry and `#fa0303` / `#030202` palette, you can also regenerate the vector `apkia_logo.svg`:

```bash
python3 -c '
import math

SIZE = 1024
CX = CY = SIZE / 2.0
RING_RADIUS = SIZE * 0.285
RADIAL_A = SIZE * 0.132
TANGENTIAL_B = SIZE * 0.092
COUNT = 7
START_ANGLE = -1.29

lines = [
    f"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {SIZE} {SIZE}\" width=\"{SIZE}\" height=\"{SIZE}\" role=\"img\" aria-labelledby=\"apkia-logo-title\">",
    "  <title id=\"apkia-logo-title\">Apkia Logo</title>",
]
for i in range(COUNT):
    ang = START_ANGLE + i * (2.0 * math.pi / COUNT)
    px = CX + RING_RADIUS * math.cos(ang)
    py = CY + RING_RADIUS * math.sin(ang)
    color = "#fa0303" if px >= CX - 1.0 else "#030202"
    lines.append(
        f"  <ellipse cx=\"0\" cy=\"0\" rx=\"{RADIAL_A:.2f}\" ry=\"{TANGENTIAL_B:.2f}\" "
        f"transform=\"translate({px:.2f} {py:.2f}) rotate({math.degrees(ang):.2f})\" fill=\"{color}\" />"
    )
lines.append("</svg>")
with open("apkia_logo.svg", "w") as f:
    f.write("\n".join(lines) + "\n")
'
```

# Modern Web Guidance

Search and retrieve standardized modern web best practices at the start of implementing or updating any web UI, CSS layout/animation, or client-side JS logic (dates/timezones, sanitization, performance, accessibility, UX fixes) before writing ad-hoc solutions or adding dependencies.

# Step 1. Search Use Cases

Run modern-web-guidance directly with npx using a 2–5 word action-oriented English query for a single web platform capability or UI pattern:


npx -y modern-web-guidance@latest search "<query>"
Note: Returns [{ "id", "description" }, ...]. Judge results by their description fields:

# Step 2. Retrieve Best Practices

Once you have relevant id(s) from the search results, call retrieve to get the full guide(s)—including both specific use-case guides that match your task and any broader discipline guide (e.g., html, css, js, forms, accessibility, color, performance, security) that applies. You can pass multiple IDs separated by commas.
npx -y modern-web-guidance@latest retrieve "<id>"

# Step 3. Verify Guidance Compliance

When generating or modifying code, cross-check the implementation against the retrieved guide before concluding:

Applicable Guidance & Fallbacks: Ensure the relevant modern patterns and necessary fallback strategies from the guide are correctly applied, without forcing unrequested features.
Task Fulfillment: Confirm that the implementation fully satisfies the user's request.
Do not run legacy-scan; it's for detecting legacy patterns to modernize, not this.


# Step 4. Disclose Skill Usage

When you consult modern-web-guidance for a task, end the response where you deliver those changes with a ### Modern Web Guidance section:

When retrieved guides shaped your code: Write one bullet (1–2 sentences, ≤75 words) per newly applied <id> in first-person voice explaining the non-obvious implementation choices, CSS/API overrides, or fallbacks <id> required and the pitfall it prevented, anchored by a short verbatim quote of that specific rule or gotcha (never the guide's intro overview): - **\`**: <Non-obvious APIs, overrides, or fallbacks applied and the pitfall prevented> ("").`
Never guess <id>s or quotes from memory after context compaction (re-run search/retrieve if needed), and credit only guide-backed changes from the current turn.
When searched/listed in this turn but zero guides applied: Write one first-person sentence naming which topics or guides you checked in modern-web-guidance and why none applied (omit if any guide applied).
