const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const UI = {
    resetSelection: document.getElementById('resetSelection'),
    invertSelection: document.getElementById('invertSelection'),
    undoSelection: document.getElementById('undoSelection'),
    rotate180: document.getElementById('rotate180'),
    snapToGrid: document.getElementById('snapToGrid'),
    resetPositions: document.getElementById('resetPositions'),
    exportJSON: document.getElementById('exportJSON'),
    importJSON: document.getElementById('importJSON'),
    fileInput: document.getElementById('fileInput'),
    labelContainer: document.getElementById('labelContainer'),
    nodeLabel: document.getElementById('nodeLabel'),
    nodeDisabled: document.getElementById('nodeDisabled')
};

const GRID_SIZE = 8;
const NODE_RADIUS = 20;
const INITIAL_GAP = 80;
const COLORS = [
    '#FFB3BA', '#FFDFBA', '#D4AF37', '#BAFFC9', 
    '#BAE1FF', '#D1BAFF', '#FFBAF2', '#A0A0A0'
];

let nodes = [];
let camera = { x: 0, y: 0, scale: 1 };
let pointers = new Map();
let lastTouchDistance = 0;
let isDraggingNodes = false;
let isSelectionBox = false;
let selectionStart = { x: 0, y: 0 };
let selectionEnd = { x: 0, y: 0 };
let dragStartX = 0, dragStartY = 0;
let initialNodesState = [];
let selectionHistory = [];
let hasMoved = false;
let tapTarget = null;
let tapTargetWasSelected = false;
let isSingleDragMode = false;

function initNodes() {
    const saved = localStorage.getItem('keyboard_matrix_nodes');
    if (saved) {
        try { nodes = JSON.parse(saved); return; } catch(e) {}
    }
    resetToGrid();
}

function resetToGrid() {
    nodes = [];
    const startX = (window.innerWidth - (GRID_SIZE - 1) * INITIAL_GAP) / 2;
    const startY = (window.innerHeight - (GRID_SIZE - 1) * INITIAL_GAP) / 2;
    for (let r = 1; r <= GRID_SIZE; r++) {
        for (let c = 1; c <= GRID_SIZE; c++) {
            nodes.push({ id: `R${r}-C${c}`, r, c, x: startX + (c - 1) * INITIAL_GAP, y: startY + (r - 1) * INITIAL_GAP, selected: false });
        }
    }
    saveNodes();
}

function saveNodes() {
    localStorage.setItem('keyboard_matrix_nodes', JSON.stringify(nodes));
}

function saveSelectionState() {
    const state = nodes.map(n => n.selected);
    selectionHistory.push(state);
    if (selectionHistory.length > 20) selectionHistory.shift();
    UI.undoSelection.disabled = false;
}

function toWorld(x, y) {
    return { x: (x - camera.x) / camera.scale, y: (y - camera.y) / camera.scale };
}

function draw() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.scale, camera.scale);

    const drawSegment = (p1, p2, isDashed) => {
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        let intruder = null, minDist = NODE_RADIUS * 1.8;
        for (const node of nodes) {
            if (node === p1 || node === p2) continue;
            const dist = Math.hypot(node.x - midX, node.y - midY);
            if (dist < minDist) { minDist = dist; intruder = node; }
        }
        ctx.beginPath();
        if (isDashed) ctx.setLineDash([8, 4]); else ctx.setLineDash([]);
        if (intruder) {
            const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
            let nx = -dy / len, ny = dx / len;
            const dot = (intruder.x - midX) * nx + (intruder.y - midY) * ny;
            if (dot > 0) { nx = -nx; ny = -ny; }
            const intensity = Math.max(0, (NODE_RADIUS * 1.8) - minDist);
            const offset = NODE_RADIUS * 0.4 + intensity * 1.1;
            ctx.moveTo(p1.x, p1.y);
            ctx.quadraticCurveTo(midX + nx * offset, midY + ny * offset, p2.x, p2.y);
        } else {
            ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
        }
        ctx.stroke();
    };

    ctx.lineWidth = 2;
    for (let r = 1; r <= GRID_SIZE; r++) {
        const rowNodes = nodes.filter(n => n.r === r && !n.disabled).sort((a, b) => a.c - b.c);
        ctx.strokeStyle = COLORS[r - 1];
        for (let i = 0; i < rowNodes.length - 1; i++) drawSegment(rowNodes[i], rowNodes[i + 1], false);
    }
    for (let c = 1; c <= GRID_SIZE; c++) {
        const colNodesSorted = nodes.filter(n => n.c === c && !n.disabled).sort((a, b) => a.r - b.r);
        ctx.strokeStyle = COLORS[c - 1];
        for (let i = 0; i < colNodesSorted.length - 1; i++) drawSegment(colNodesSorted[i], colNodesSorted[i + 1], true);
    }

    nodes.forEach(node => {
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2);
        
        ctx.globalAlpha = node.disabled ? 0.2 : 1.0;
        ctx.fillStyle = node.selected ? '#333' : '#fff'; ctx.fill();
        ctx.strokeStyle = '#333'; ctx.stroke();
        
        ctx.fillStyle = node.selected ? '#fff' : '#333';
        ctx.font = '10px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        
        if (node.label) {
            ctx.fillText(node.id, node.x, node.y - 7);
            ctx.fillText(node.label, node.x, node.y + 7);
        } else {
            ctx.fillText(node.id, node.x, node.y);
        }
        ctx.globalAlpha = 1.0;
    });

    // Update label UI
    const selectedNodes = nodes.filter(n => n.selected);
    if (selectedNodes.length === 1) {
        UI.labelContainer.style.display = 'flex';
        if (document.activeElement !== UI.nodeLabel) {
            UI.nodeLabel.value = selectedNodes[0].label || '';
        }
        UI.nodeDisabled.checked = !!selectedNodes[0].disabled;
    } else {
        UI.labelContainer.style.display = 'none';
    }

    ctx.restore();

    if (isSelectionBox) {
        const left = Math.min(selectionStart.x, selectionEnd.x);
        const top = Math.min(selectionStart.y, selectionEnd.y);
        const width = Math.abs(selectionEnd.x - selectionStart.x);
        const height = Math.abs(selectionEnd.y - selectionStart.y);
        const isCrossing = selectionEnd.x < selectionStart.x;
        ctx.strokeStyle = isCrossing ? 'rgba(0, 255, 0, 0.8)' : 'rgba(0, 100, 255, 0.8)';
        ctx.fillStyle = isCrossing ? 'rgba(0, 255, 0, 0.1)' : 'rgba(0, 100, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.fillRect(left, top, width, height);
        ctx.strokeRect(left, top, width, height);
    }
    requestAnimationFrame(draw);
}

canvas.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, e);
    const worldPos = toWorld(e.clientX, e.clientY);
    if (pointers.size === 1) {
        hasMoved = false;
        tapTarget = nodes.find(n => Math.hypot(n.x - worldPos.x, n.y - worldPos.y) < NODE_RADIUS);
        if (tapTarget) {
            isDraggingNodes = true; dragStartX = worldPos.x; dragStartY = worldPos.y;
            tapTargetWasSelected = tapTarget.selected;
            const anySelected = nodes.some(n => n.selected);
            if (!anySelected && !tapTargetWasSelected) { isSingleDragMode = true; tapTarget.selected = true; }
            else { isSingleDragMode = false; if (!tapTarget.selected) tapTarget.selected = true; }
            initialNodesState = nodes.map(n => ({ x: n.x, y: n.y, selected: n.selected }));
        } else {
            isSelectionBox = true;
            selectionStart = { x: e.clientX, y: e.clientY };
            selectionEnd = { x: e.clientX, y: e.clientY };
        }
    } else if (pointers.size === 2) {
        isDraggingNodes = false; isSelectionBox = false;
        const pts = Array.from(pointers.values());
        lastTouchDistance = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
    }
});

canvas.addEventListener('pointermove', e => {
    const prevPointer = pointers.get(e.pointerId); if (!prevPointer) return;
    const dx_screen = e.clientX - prevPointer.clientX;
    const dy_screen = e.clientY - prevPointer.clientY;
    pointers.set(e.pointerId, e);

    if (pointers.size === 1) {
        if (isDraggingNodes) {
            const worldPos = toWorld(e.clientX, e.clientY);
            const dx = worldPos.x - dragStartX, dy = worldPos.y - dragStartY;
            if (Math.hypot(dx, dy) > 5) hasMoved = true;
            nodes.forEach((node, i) => { if (initialNodesState[i].selected) { node.x = initialNodesState[i].x + dx; node.y = initialNodesState[i].y + dy; } });
        } else if (isSelectionBox) {
            selectionEnd = { x: e.clientX, y: e.clientY };
            if (Math.hypot(selectionEnd.x - selectionStart.x, selectionEnd.y - selectionStart.y) > 10) hasMoved = true;
        }
    } else if (pointers.size === 2) {
        hasMoved = true;
        const pts = Array.from(pointers.values());
        const currentDist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
        const zoomFactor = currentDist / lastTouchDistance;
        const midX = (pts[0].clientX + pts[1].clientX) / 2, midY = (pts[0].clientY + pts[1].clientY) / 2;
        const worldBefore = toWorld(midX, midY);
        camera.scale *= zoomFactor;
        const worldAfter = toWorld(midX, midY);
        camera.x += (worldAfter.x - worldBefore.x) * camera.scale; camera.y += (worldAfter.y - worldBefore.y) * camera.scale;
        camera.x += dx_screen; camera.y += dy_screen;
        lastTouchDistance = currentDist;
    }
});

canvas.addEventListener('pointerup', e => {
    if (pointers.size === 1) {
        if (tapTarget) {
            if (!hasMoved) { saveSelectionState(); tapTarget.selected = !tapTargetWasSelected; }
            else if (isSingleDragMode) { tapTarget.selected = false; }
            saveNodes();
        } else if (isSelectionBox) {
            if (!hasMoved) {
                // Тап по пустому месту
                saveSelectionState();
                nodes.forEach(n => n.selected = false);
            } else {
                // Прямоугольное выделение
                saveSelectionState();
                const wStart = toWorld(selectionStart.x, selectionStart.y);
                const wEnd = toWorld(selectionEnd.x, selectionEnd.y);
                const left = Math.min(wStart.x, wEnd.x), right = Math.max(wStart.x, wEnd.x);
                const top = Math.min(wStart.y, wEnd.y), bottom = Math.max(wStart.y, wEnd.y);
                const isCrossing = selectionEnd.x < selectionStart.x;

                nodes.forEach(n => {
                    const inRect = isCrossing 
                        ? (n.x + NODE_RADIUS > left && n.x - NODE_RADIUS < right && n.y + NODE_RADIUS > top && n.y - NODE_RADIUS < bottom)
                        : (n.x - NODE_RADIUS > left && n.x + NODE_RADIUS < right && n.y - NODE_RADIUS > top && n.y + NODE_RADIUS < bottom);
                    if (inRect) n.selected = !n.selected;
                });
            }
            saveNodes();
        }
    }
    pointers.delete(e.pointerId);
    isDraggingNodes = false; isSelectionBox = false; tapTarget = null;
});

UI.resetSelection.onclick = () => { saveSelectionState(); nodes.forEach(n => n.selected = false); saveNodes(); };
UI.invertSelection.onclick = () => { saveSelectionState(); nodes.forEach(n => n.selected = !n.selected); saveNodes(); };
UI.undoSelection.onclick = () => { if (selectionHistory.length > 0) { const state = selectionHistory.pop(); nodes.forEach((n, i) => n.selected = state[i]); if (selectionHistory.length === 0) UI.undoSelection.disabled = true; saveNodes(); } };
UI.rotate180.onclick = () => {
    const sel = nodes.filter(n => n.selected); if (sel.length < 2) return;
    let sx = 0, sy = 0; sel.forEach(n => { sx += n.x; sy += n.y; });
    const cx = sx / sel.length, cy = sy / sel.length;
    sel.forEach(n => { n.x = 2 * cx - n.x; n.y = 2 * cy - n.y; });
    saveNodes();
};
UI.snapToGrid.onclick = () => {
    const step = INITIAL_GAP / 5;
    nodes.forEach(n => { if (n.selected) { n.x = Math.round(n.x / step) * step; n.y = Math.round(n.y / step) * step; } });
    saveNodes();
};
UI.resetPositions.onclick = () => { if (confirm('Сбросить позиции?')) resetToGrid(); };

UI.exportJSON.onclick = () => {
    const data = JSON.stringify(nodes, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keyboard_matrix_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

UI.importJSON.onclick = () => {
    UI.fileInput.click();
};

UI.fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (Array.isArray(data)) {
                nodes = data;
                saveNodes();
                alert('Данные успешно импортированы!');
            }
        } catch(err) {
            alert('Ошибка при чтении файла');
        }
    };
    reader.readAsText(file);
};

UI.nodeLabel.oninput = () => {
    const selectedNodes = nodes.filter(n => n.selected);
    if (selectedNodes.length === 1) {
        selectedNodes[0].label = UI.nodeLabel.value;
        saveNodes();
    }
};

UI.nodeDisabled.onchange = () => {
    const selectedNodes = nodes.filter(n => n.selected);
    if (selectedNodes.length === 1) {
        selectedNodes[0].disabled = UI.nodeDisabled.checked;
        saveNodes();
    }
};

initNodes(); draw();