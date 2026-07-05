/*=========================================================
                    PIXORA
        Browser Based Pixel Drawing Application
        Developed by Vanshika Agarwal
==========================================================*/


/*=========================================================
                    DOM ELEMENTS
==========================================================*/

const canvas = document.getElementById("pixelCanvas");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("customColor");
const gridSelector = document.getElementById("gridSize");

const toolButtons = document.querySelectorAll(".tool-btn");

const toolLabel = document.getElementById("currentTool");
const colorLabel = document.getElementById("currentColor");
const gridLabel = document.getElementById("currentGrid");

const undoButton = document.getElementById("undoBtn");
const redoButton = document.getElementById("redoBtn");
const clearCanvasButton = document.getElementById("clearCanvasBtn");
const downloadButton = document.getElementById("downloadBtn");


/*=========================================================
                APPLICATION STATE
==========================================================*/

const appState = {
    canvasSize: 640,
    gridSize: 32,
    pixelSize: 20,
    activeTool: "pen",
    activeColor: "#000000",
    isDrawing: false,
    history: [],
    redoHistory: [],
    rainbowMode: false,
    hoveredPixel: null,
};


/*=========================================================
                    PIXEL GRID
==========================================================*/

let pixelGrid = [];


/*=========================================================
                    DEFAULT COLORS
==========================================================*/

const DEFAULT_PIXEL_COLOR = "#FFFFFF";
const GRID_LINE_COLOR = "#D1D5DB";


/*=========================================================
                PRESET COLOR PALETTE
==========================================================*/

const PRESET_COLORS = [
    "#000000", "#FFFFFF", "#EF4444", "#22C55E",
    "#3B82F6", "#FACC15", "#F97316", "#8B5CF6",
    "#06B6D4", "#EC4899", "#6B7280", "#84CC16",
    "#A855F7", "#14B8A6", "#FB7185", "#F59E0B"
];


/*=========================================================
                CREATE EMPTY GRID
==========================================================*/

function createEmptyGrid() {
    pixelGrid = [];
    for (let row = 0; row < appState.gridSize; row++) {
        const currentRow = [];
        for (let column = 0; column < appState.gridSize; column++) {
            currentRow.push(DEFAULT_PIXEL_COLOR);
        }
        pixelGrid.push(currentRow);
    }
}


/*=========================================================
                CANVAS SETUP
==========================================================*/

function setupCanvas() {
    appState.pixelSize = Math.floor(appState.canvasSize / appState.gridSize);
    canvas.width = appState.pixelSize * appState.gridSize;
    canvas.height = canvas.width;
}

function refreshCanvas() {
    renderCanvas();
    updateStatusBar();
}


/*=========================================================
                    RENDER CANVAS
==========================================================*/

function renderCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let row = 0; row < appState.gridSize; row++) {
        for (let column = 0; column < appState.gridSize; column++) {
            const pixelColor = pixelGrid[row][column];
            const x = column * appState.pixelSize;
            const y = row * appState.pixelSize;

            ctx.fillStyle = pixelColor;
            ctx.fillRect(x, y, appState.pixelSize, appState.pixelSize);

            ctx.strokeStyle = GRID_LINE_COLOR;
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, appState.pixelSize, appState.pixelSize);
        }
    }

    // FIX: this hover-preview block used to live OUTSIDE this function,
    // right after its closing brace, so it only ever ran once (at file
    // load) and never again. It now runs every time the canvas redraws.
    if (appState.hoveredPixel && !appState.isDrawing) {
        const row = appState.hoveredPixel.row;
        const column = appState.hoveredPixel.column;

        ctx.globalAlpha = 0.35;
        ctx.fillStyle =
            appState.activeTool === "eraser" ? "#FFFFFF" : appState.activeColor;
        ctx.fillRect(
            column * appState.pixelSize,
            row * appState.pixelSize,
            appState.pixelSize,
            appState.pixelSize
        );
        ctx.globalAlpha = 1;
    }
}


/*=========================================================
                GET PIXEL FROM MOUSE
==========================================================*/

function getPixelFromMouse(event) {
    const canvasRectangle = canvas.getBoundingClientRect();
    const mouseX = event.clientX - canvasRectangle.left;
    const mouseY = event.clientY - canvasRectangle.top;

    const column = Math.floor(mouseX / appState.pixelSize);
    const row = Math.floor(mouseY / appState.pixelSize);

    if (row < 0 || row >= appState.gridSize || column < 0 || column >= appState.gridSize) {
        return null;
    }

    return { row, column };
}


/*=========================================================
                    PAINT PIXEL
==========================================================*/

function paintPixel(row, column) {
    if (appState.activeTool === "eraser") {
        pixelGrid[row][column] = DEFAULT_PIXEL_COLOR;
    } else {
        const drawingColor = appState.rainbowMode
            ? getRandomColor()
            : appState.activeColor;
        pixelGrid[row][column] = drawingColor;
    }
    saveDrawing();
}


/*=========================================================
                VALID PIXEL CHECK
==========================================================*/

function isValidPixel(row, column) {
    return (
        row >= 0 &&
        row < appState.gridSize &&
        column >= 0 &&
        column < appState.gridSize
    );
}


/*=========================================================
                FLOOD FILL
==========================================================*/

function floodFill(startRow, startColumn, newColor) {
    const targetColor = pixelGrid[startRow][startColumn];
    if (targetColor === newColor) return;

    const stack = [[startRow, startColumn]];

    while (stack.length > 0) {
        const [row, column] = stack.pop();
        if (!isValidPixel(row, column)) continue;
        if (pixelGrid[row][column] !== targetColor) continue;

        pixelGrid[row][column] = newColor;
        stack.push([row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]);
    }

    saveDrawing();
    renderCanvas();
}


/*=========================================================
                SAVE CURRENT STATE (for undo/redo)
==========================================================*/

function saveCanvasState() {
    const snapshot = pixelGrid.map((row) => [...row]);
    appState.history.push(snapshot);
    appState.redoHistory = [];

    if (appState.history.length > 50) {
        appState.history.shift();
    }
}


/*=========================================================
                    UNDO
    FIX: moved out of the mousedown listener to the top level
    so it's actually reachable from the Undo button and Ctrl+Z.
==========================================================*/

function undo() {
    if (appState.history.length === 0) return;

    const currentState = pixelGrid.map((row) => [...row]);
    appState.redoHistory.push(currentState);
    pixelGrid = appState.history.pop();

    saveDrawing();
    renderCanvas();
}


/*=========================================================
                    REDO
    FIX: same issue as undo() above.
==========================================================*/

function redo() {
    if (appState.redoHistory.length === 0) return;

    const currentState = pixelGrid.map((row) => [...row]);
    appState.history.push(currentState);
    pixelGrid = appState.redoHistory.pop();

    saveDrawing();
    renderCanvas();
}


/*=========================================================
                    CLEAR CANVAS
    FIX: same issue as undo()/redo() above.
==========================================================*/

function clearCanvas() {
    const userConfirmed = confirm("Are you sure you want to clear the canvas?");
    if (!userConfirmed) return;

    saveCanvasState();
    createEmptyGrid();
    saveDrawing();
    renderCanvas();
}


/*=========================================================
                    EXPORT PNG
    FIX: same issue as undo()/redo()/clearCanvas() above.
==========================================================*/

function exportDrawing() {
    const exportCanvas = document.createElement("canvas");
    const exportContext = exportCanvas.getContext("2d");
    const exportPixelSize = Math.max(16, Math.floor(512 / appState.gridSize));

    exportCanvas.width = appState.gridSize * exportPixelSize;
    exportCanvas.height = exportCanvas.width;

    for (let row = 0; row < appState.gridSize; row++) {
        for (let column = 0; column < appState.gridSize; column++) {
            exportContext.fillStyle = pixelGrid[row][column];
            exportContext.fillRect(
                column * exportPixelSize,
                row * exportPixelSize,
                exportPixelSize,
                exportPixelSize
            );
        }
    }

    const downloadLink = document.createElement("a");
    downloadLink.download = "pixora-art.png";
    downloadLink.href = exportCanvas.toDataURL("image/png");
    downloadLink.click();
}


/*=========================================================
                UPDATE STATUS BAR
==========================================================*/

function updateStatusBar() {
    toolLabel.textContent =
        appState.activeTool.charAt(0).toUpperCase() + appState.activeTool.slice(1);
    colorLabel.textContent = appState.activeColor;
    gridLabel.textContent = `${appState.gridSize} × ${appState.gridSize}`;
}


/*=========================================================
                CANVAS EVENTS
    FIX: this listener used to have undo/redo/clearCanvas/
    exportDrawing declared inside it (see notes above). Now it
    only contains the logic that actually belongs to "mousedown".
==========================================================*/

canvas.addEventListener("mousedown", (event) => {
    appState.isDrawing = true;
    saveCanvasState();

    const pixel = getPixelFromMouse(event);
    if (!pixel) return;

    if (appState.activeTool === "fill") {
        floodFill(pixel.row, pixel.column, appState.activeColor);
    } else {
        paintPixel(pixel.row, pixel.column);
        renderCanvas();
    }
});

canvas.addEventListener("mousemove", (event) => {
    // FIX: previously "appState.hoveredPixel = pixel" ran BEFORE
    // "const pixel = getPixelFromMouse(event)" was declared, which
    // threw a ReferenceError on every mouse move (temporal dead zone).
    const pixel = getPixelFromMouse(event);
    appState.hoveredPixel = pixel;

    if (!appState.isDrawing) {
        renderCanvas(); // repaint so the hover-highlight follows the cursor
        return;
    }

    if (!pixel) return;

    if (appState.activeTool !== "fill") {
        paintPixel(pixel.row, pixel.column);
        renderCanvas();
    }
});

// Added: clears the hover highlight when the cursor leaves the canvas
canvas.addEventListener("mouseleave", () => {
    appState.hoveredPixel = null;
    renderCanvas();
});

window.addEventListener("mouseup", () => {
    appState.isDrawing = false;
});


/*=========================================================
                SET ACTIVE TOOL
==========================================================*/

function setActiveTool(toolName) {
    appState.activeTool = toolName;
    toolButtons.forEach((button) => {
        button.classList.toggle("active", button.dataset.tool === toolName);
    });
    updateStatusBar();
}


/*=========================================================
                TOOL SELECTION
==========================================================*/

toolButtons.forEach((button) => {
    button.addEventListener("click", () => {
        setActiveTool(button.dataset.tool);
    });
});


/*=========================================================
                CUSTOM COLOR PICKER
==========================================================*/

colorPicker.addEventListener("input", (event) => {
    appState.activeColor = event.target.value;

    document.querySelectorAll(".color-swatch").forEach((swatch) => {
        swatch.classList.remove("active");
    });

    colorPicker.value = event.target.value;
    updateStatusBar();
});


/*=========================================================
                GRID SIZE CHANGER
==========================================================*/

gridSelector.addEventListener("change", (event) => {
    const newGridSize = Number(event.target.value);
    const userConfirmed = confirm(
        "Changing the grid size will clear your drawing.\n\nDo you want to continue?"
    );

    if (!userConfirmed) {
        event.target.value = appState.gridSize;
        return;
    }

    appState.gridSize = newGridSize;
    appState.history = [];
    appState.redoHistory = [];
    initializeApplication();
    saveDrawing();
});


/*=========================================================
                BUILD COLOR PALETTE
==========================================================*/

function buildColorPalette() {
    const paletteContainer = document.getElementById("colorPalette");
    paletteContainer.innerHTML = "";

    PRESET_COLORS.forEach((color) => {
        const swatch = document.createElement("div");
        swatch.classList.add("color-swatch");
        swatch.style.backgroundColor = color;

        if (color === appState.activeColor) {
            swatch.classList.add("active");
        }

        swatch.addEventListener("click", () => {
            setActiveColor(color);
        });

        paletteContainer.appendChild(swatch);
    });
}


/*=========================================================
                SET ACTIVE COLOR
==========================================================*/

function setActiveColor(color) {
    appState.activeColor = color;
    colorPicker.value = color;

    document.querySelectorAll(".color-swatch").forEach((swatch) => {
        swatch.classList.toggle("active", swatch.style.backgroundColor === color);
    });

    updateStatusBar();
}


/*=========================================================
                RANDOM COLOR
==========================================================*/

function getRandomColor() {
    const randomValue = Math.floor(Math.random() * 16777215);
    return "#" + randomValue.toString(16).padStart(6, "0");
}


/*=========================================================
                    SAVE DRAWING
==========================================================*/

function saveDrawing() {
    const drawingData = {
        grid: pixelGrid,
        gridSize: appState.gridSize
    };
    localStorage.setItem("pixoraDrawing", JSON.stringify(drawingData));
}


/*=========================================================
                    LOAD DRAWING
==========================================================*/

function loadDrawing() {
    const savedDrawing = localStorage.getItem("pixoraDrawing");
    if (!savedDrawing) return;

    const drawingData = JSON.parse(savedDrawing);
    appState.gridSize = drawingData.gridSize;
    gridSelector.value = drawingData.gridSize;

    setupCanvas();
    pixelGrid = drawingData.grid;
    refreshCanvas();
}


/*=========================================================
                KEYBOARD SHORTCUTS
==========================================================*/

document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (event.ctrlKey && key === "z") {
        event.preventDefault();
        undo();
        return;
    }

    if (event.ctrlKey && key === "y") {
        event.preventDefault();
        redo();
        return;
    }

    switch (key) {
        case "p":
            setActiveTool("pen");
            break;
        case "e":
            setActiveTool("eraser");
            break;
        case "f":
            setActiveTool("fill");
            break;
        case "r":
            appState.rainbowMode = !appState.rainbowMode;
            break;
    }
});


/*=========================================================
                BUTTON EVENT LISTENERS
    FIX: undoButton/redoButton were fetched from the DOM but
    never actually had a click listener attached to them.
==========================================================*/

undoButton.addEventListener("click", undo);
redoButton.addEventListener("click", redo);
clearCanvasButton.addEventListener("click", clearCanvas);
downloadButton.addEventListener("click", exportDrawing);


/*=========================================================
                APPLICATION INITIALIZATION
    FIX: this function used to be declared TWICE in the file.
    The second declaration silently overwrote this one (the one
    that builds the palette and highlights the active tool),
    so those steps never ran on startup. Now there's only one.
==========================================================*/

function initializeApplication() {
    createEmptyGrid();
    setupCanvas();
    buildColorPalette();
    setActiveTool(appState.activeTool);
    refreshCanvas();
}


/*=========================================================
                START APPLICATION
==========================================================*/

initializeApplication();
loadDrawing();