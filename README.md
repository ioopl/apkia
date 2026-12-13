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

Open nav.js and edit the MENU_SECTIONS array—add, remove, rename, or reorder links or dropdown children in that single location and every page updates automatically.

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
