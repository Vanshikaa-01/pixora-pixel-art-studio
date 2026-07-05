# 🎨 Pixora — Browser-Based Pixel Art Studio

Pixora is a lightweight, no-dependencies pixel art drawing app that runs entirely in the browser. Draw on a customizable grid, pick from a preset palette or your own custom color, fill regions in one click, undo/redo your work, and export your creation as a PNG.

Built with vanilla **HTML, CSS, and JavaScript** — no frameworks, no build step, no installs.

## Features

- **Drawing tools** — Pen, Eraser, and Bucket Fill
- **Color palette** — 16 preset colors plus a custom color picker
- **Adjustable grid size** — Switch between 16×16, 32×32, and 64×64 canvases
- **Undo / Redo** — Up to 50 steps of history, via buttons or keyboard shortcuts
- **Rainbow mode** — Toggle for randomized colors while drawing
- **Hover preview** — See a live preview of your next stroke before you commit it
- **Autosave** — Your drawing is saved to `localStorage` and reloaded automatically
- **PNG export** — Download your artwork as a scaled-up PNG image
- **Responsive status bar** — Shows the active tool, color, and grid size at a glance

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `P` | Switch to Pen tool |
| `E` | Switch to Eraser tool |
| `F` | Switch to Fill tool |
| `R` | Toggle Rainbow mode |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` | Redo |

## 📂 Project Structure

```text
pixelartproj/
├── index.html      # App layout and UI structure
├── style.css       # Dark-themed, responsive styling
└── script.js       # Drawing logic, state management, and interactions
```

## How It Works

- The canvas is rendered on an HTML5 `<canvas>` element, with each pixel represented as a cell in a 2D grid stored in application state.
- Drawing, erasing, and filling update the grid data, which is then redrawn to the canvas.
- Flood fill uses an iterative stack-based algorithm to avoid recursion limits on larger grids.
- Undo/redo works by snapshotting the grid state before each drawing action.
- Exporting renders the grid onto an offscreen canvas at a higher resolution before triggering a PNG download.

## Tech Stack

- HTML5 Canvas API
- Vanilla JavaScript (ES6+)
- CSS3 (custom properties, flexbox/grid layout)
- Google Fonts (Outfit)

---

## 💡 Concepts Implemented

- HTML5 Canvas Rendering
- Pixel Grid Management
- Event Handling
- Flood Fill Algorithm
- State Management
- Undo/Redo History
- DOM Manipulation
- Responsive User Interface

---

## 🔮 Future Improvements

- Zoom In / Zoom Out
- Eyedropper Tool
- Mirror Drawing
- Multiple Brush Sizes
- Layer Support
- Save & Load Projects
- Keyboard Shortcuts
- Mobile Touch Support

---

## 📚 What I Learned

While building Pixora, I gained practical experience with:

- Working with the HTML5 Canvas API
- Managing application state in JavaScript
- Building drawing tools from scratch
- Implementing undo/redo functionality
- Creating responsive layouts using CSS
- Handling user interactions and mouse events
- Exporting canvas content as downloadable images

---

