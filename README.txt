InStrat website prototype (static export) - prepared by Redream Solutions

Deploy on Vercel
  1. Drag this folder onto vercel.com/new (or run: npx vercel --prod inside it).
  2. Framework preset: "Other". No build command. Output directory: the folder root.

Pages
  /                      Prototype shell (page menu, desktop/phone view)
  /start.html            Start page
  /moodboard.html        Live mood board deck
  /direction-1/...       Patterns of Progress
  /direction-2/...       Purposeful Simplicity

Notes
  - Plain static HTML, CSS and JS. Fonts, images and libraries are all inside assets/.
  - "Edit text" in the shell only works inside the Claude artifact, so it stays hidden here.
  - Pages carry noindex so search engines skip them.
