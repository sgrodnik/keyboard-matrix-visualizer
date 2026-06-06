const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const UI = {
    menuBtn: document.getElementById('menuBtn'),
    menuDropdown: document.getElementById('menuDropdown'),
    helpBtn: document.getElementById('helpBtn'),
    helpModal: document.getElementById('helpModal'),
    closeHelp: document.getElementById('closeHelp'),
    startDemo: document.getElementById('startDemo'),
    toggleFullscreen: document.getElementById('toggleFullscreen'),
    invertSelection: document.getElementById('invertSelection'),
    undoSelection: document.getElementById('undoSelection'),
    rotate180: document.getElementById('rotate180'),
    snapToGrid: document.getElementById('snapToGrid'),
    optimizeConnections: document.getElementById('optimizeConnections'),
    addMatrix: document.getElementById('addMatrix'),
    cloneMatrix: document.getElementById('cloneMatrix'),
    deleteSelected: document.getElementById('deleteSelected'),
    resetPositions: document.getElementById('resetPositions'),
    flipHorizontal: document.getElementById('flipHorizontal'),
    exportJSON: document.getElementById('exportJSON'),
    importJSON: document.getElementById('importJSON'),
    fileInput: document.getElementById('fileInput'),
    labelContainer: document.getElementById('labelContainer'),
    nodeLabel: document.getElementById('nodeLabel'),
    nodeDisabled: document.getElementById('nodeDisabled')
};

const DEMO_DATA = [
  {"id":"R1-C1","r":1,"c":1,"x":-320,"y":192,"label":"Esc","matrixId":"demo"},
  {"id":"R1-C2","r":1,"c":2,"x":-160,"y":195.2,"label":"2","rowParentId":"R1-C1","matrixId":"demo"},
  {"id":"R1-C3","r":1,"c":3,"x":0.4,"y":194.8,"label":"4","rowParentId":"R1-C2","matrixId":"demo"},
  {"id":"R1-C4","r":1,"c":4,"x":159.3,"y":195.1,"label":"6","rowParentId":"R1-C3","matrixId":"demo"},
  {"id":"R1-C5","r":1,"c":5,"x":319.3,"y":195.1,"label":"8","rowParentId":"R1-C4","matrixId":"demo"},
  {"id":"R1-C6","r":1,"c":6,"x":479.3,"y":195.1,"label":"0","rowParentId":"R1-C5","matrixId":"demo"},
  {"id":"R1-C7","r":1,"c":7,"x":639.3,"y":195.1,"label":"F12","rowParentId":"R1-C6","matrixId":"demo"},
  {"id":"R1-C8","r":1,"c":8,"x":558.4,"y":514.9,"label":"Down","rowParentId":"R1-C7","matrixId":"demo"},
  {"id":"R2-C1","r":2,"c":1,"x":-320.5,"y":273.3,"label":"Tab","colParentId":"R1-C1","matrixId":"demo"},
  {"id":"R2-C2","r":2,"c":2,"x":-160,"y":275.2,"rowParentId":"R2-C1","colParentId":"R1-C2","matrixId":"demo"},
  {"id":"R2-C3","r":2,"c":3,"x":0.4,"y":274.8,"rowParentId":"R2-C2","colParentId":"R1-C3","matrixId":"demo"},
  {"id":"R2-C4","r":2,"c":4,"x":159.3,"y":275.1,"rowParentId":"R2-C3","colParentId":"R1-C4","matrixId":"demo"},
  {"id":"R2-C5","r":2,"c":5,"x":319.3,"y":275.1,"rowParentId":"R2-C4","colParentId":"R1-C5","matrixId":"demo"},
  {"id":"R2-C6","r":2,"c":6,"x":479.3,"y":275.1,"label":"P","rowParentId":"R2-C5","colParentId":"R1-C6","matrixId":"demo"},
  {"id":"R2-C7","r":2,"c":7,"x":639.3,"y":275.1,"label":"]","rowParentId":"R2-C6","colParentId":"R1-C7","matrixId":"demo"},
  {"id":"R2-C8","r":2,"c":8,"x":458.2,"y":516.7,"label":"Left","rowParentId":"R2-C6","colParentId":"R1-C8","matrixId":"demo"},
  {"id":"R3-C1","r":3,"c":1,"x":-320,"y":352,"label":"Caps","colParentId":"R2-C1","matrixId":"demo"},
  {"id":"R3-C2","r":3,"c":2,"x":-160,"y":355.2,"rowParentId":"R3-C1","colParentId":"R2-C2","matrixId":"demo"},
  {"id":"R3-C3","r":3,"c":3,"x":0.4,"y":354.8,"rowParentId":"R3-C2","colParentId":"R2-C3","matrixId":"demo"},
  {"id":"R3-C4","r":3,"c":4,"x":159.3,"y":355.1,"rowParentId":"R3-C3","colParentId":"R2-C4","matrixId":"demo"},
  {"id":"R3-C5","r":3,"c":5,"x":319.3,"y":355.1,"rowParentId":"R3-C4","colParentId":"R2-C5","matrixId":"demo"},
  {"id":"R3-C6","r":3,"c":6,"x":479.3,"y":355.1,"label":"Ñ","rowParentId":"R3-C5","colParentId":"R2-C6","matrixId":"demo"},
  {"id":"R3-C7","r":3,"c":7,"x":639.3,"y":355.1,"label":"}","rowParentId":"R3-C6","colParentId":"R2-C7","matrixId":"demo"},
  {"id":"R3-C8","r":3,"c":8,"x":155.1,"y":515.1,"label":"Space ","rowParentId":"R3-C4","colParentId":"R2-C8","matrixId":"demo"},
  {"id":"R4-C1","r":4,"c":1,"x":-320,"y":432,"label":"Shift ","colParentId":"R3-C1","matrixId":"demo"},
  {"id":"R4-C2","r":4,"c":2,"x":-160,"y":435.2,"label":"Z","rowParentId":"R4-C1","colParentId":"R3-C2","matrixId":"demo"},
  {"id":"R4-C3","r":4,"c":3,"x":0.4,"y":434.8,"label":"C","rowParentId":"R4-C2","colParentId":"R3-C3","matrixId":"demo"},
  {"id":"R4-C4","r":4,"c":4,"x":159.3,"y":435.1,"label":"B","rowParentId":"R4-C3","colParentId":"R3-C4","matrixId":"demo"},
  {"id":"R4-C5","r":4,"c":5,"x":319.3,"y":435.1,"label":"Supr","rowParentId":"R4-C4","colParentId":"R3-C5","matrixId":"demo"},
  {"id":"R4-C6","r":4,"c":6,"x":479.3,"y":435.1,"label":"AV","rowParentId":"R4-C5","colParentId":"R3-C6","matrixId":"demo"},
  {"id":"R4-C7","r":4,"c":7,"x":626.9,"y":511.6,"label":"Right ","rowParentId":"R4-C6","colParentId":"R3-C7","matrixId":"demo"},
  {"id":"R4-C8","r":4,"c":8,"x":-327.7,"y":506.8,"label":"Ctrl","rowParentId":"R4-C1","colParentId":"R5-C8","matrixId":"demo"},
  {"id":"R5-C1","r":5,"c":1,"x":-240.9,"y":428.4,"label":"<>","colParentId":"R4-C1","matrixId":"demo"},
  {"id":"R5-C2","r":5,"c":2,"x":-80,"y":432,"label":"X","rowParentId":"R5-C1","colParentId":"R4-C2","matrixId":"demo"},
  {"id":"R5-C3","r":5,"c":3,"x":80,"y":432,"label":"V","rowParentId":"R5-C2","colParentId":"R4-C3","matrixId":"demo"},
  {"id":"R5-C4","r":5,"c":4,"x":239.3,"y":426.5,"label":"N","rowParentId":"R5-C3","colParentId":"R4-C4","matrixId":"demo"},
  {"id":"R5-C5","r":5,"c":5,"x":399.3,"y":426.5,"label":"Fin","rowParentId":"R5-C4","colParentId":"R4-C5","matrixId":"demo"},
  {"id":"R5-C6","r":5,"c":6,"x":559.3,"y":426.5,"label":"Up","rowParentId":"R5-C5","colParentId":"R4-C6","matrixId":"demo"},
  {"id":"R5-C7","r":5,"c":7,"x":719.9,"y":513.5,"label":"Fn","rowParentId":"R5-C6","colParentId":"R4-C7","matrixId":"demo"},
  {"id":"R5-C8","r":5,"c":8,"x":-250.5,"y":508.4,"label":"Win","rowParentId":"R5-C1","colParentId":"R6-C8","matrixId":"demo"},
  {"id":"R6-C1","r":6,"c":1,"x":-241.2,"y":351.5,"label":"A","colParentId":"R5-C1","matrixId":"demo"},
  {"id":"R6-C2","r":6,"c":2,"x":-80,"y":352,"rowParentId":"R6-C1","colParentId":"R5-C2","matrixId":"demo"},
  {"id":"R6-C3","r":6,"c":3,"x":81.8,"y":350.1,"rowParentId":"R6-C2","colParentId":"R5-C3","matrixId":"demo"},
  {"id":"R6-C4","r":6,"c":4,"x":239.3,"y":346.5,"rowParentId":"R6-C3","colParentId":"R5-C4","matrixId":"demo"},
  {"id":"R6-C5","r":6,"c":5,"x":399.3,"y":346.5,"rowParentId":"R6-C4","colParentId":"R5-C5","matrixId":"demo"},
  {"id":"R6-C6","r":6,"c":6,"x":559.3,"y":346.8,"label":"{","rowParentId":"R6-C5","colParentId":"R5-C6","matrixId":"demo"},
  {"id":"R6-C7","r":6,"c":7,"x":724.5,"y":440.3,"label":"Shift ","rowParentId":"R6-C6","colParentId":"R5-C7","matrixId":"demo"},
  {"id":"R6-C8","r":6,"c":8,"x":-166.7,"y":517.8,"label":"Alt","rowParentId":"R6-C2","colParentId":"R3-C8","matrixId":"demo"},
  {"id":"R7-C1","r":7,"c":1,"x":-241.2,"y":271.5,"label":"Q","colParentId":"R6-C1","matrixId":"demo"},
  {"id":"R7-C2","r":7,"c":2,"x":-80,"y":272,"rowParentId":"R7-C1","colParentId":"R6-C2","matrixId":"demo"},
  {"id":"R7-C3","r":7,"c":3,"x":80,"y":272,"rowParentId":"R7-C2","colParentId":"R6-C3","matrixId":"demo"},
  {"id":"R7-C4","r":7,"c":4,"x":239.3,"y":266.5,"rowParentId":"R7-C3","colParentId":"R6-C4","matrixId":"demo"},
  {"id":"R7-C5","r":7,"c":5,"x":399.3,"y":266.5,"rowParentId":"R7-C4","colParentId":"R6-C5","matrixId":"demo"},
  {"id":"R7-C6","r":7,"c":6,"x":559.3,"y":266.5,"label":"[","rowParentId":"R7-C5","colParentId":"R6-C6","matrixId":"demo"},
  {"id":"R7-C7","r":7,"c":7,"x":725.6,"y":273.7,"label":"Enter ","rowParentId":"R7-C6","colParentId":"R6-C7","matrixId":"demo"},
  {"id":"R7-C8","r":7,"c":8,"x":915.6,"y":166.4,"disabled":true,"rowParentId":"R7-C7","colParentId":"R6-C8","matrixId":"demo"},
  {"id":"R8-C1","r":8,"c":1,"x":-241.2,"y":191.5,"label":"1","colParentId":"R7-C1","matrixId":"demo"},
  {"id":"R8-C2","r":8,"c":2,"x":-80,"y":192,"label":"3","rowParentId":"R8-C1","colParentId":"R7-C2","matrixId":"demo"},
  {"id":"R8-C3","r":8,"c":3,"x":80,"y":192,"label":"5","rowParentId":"R8-C2","colParentId":"R7-C3","matrixId":"demo"},
  {"id":"R8-C4","r":8,"c":4,"x":239.3,"y":186.5,"label":"7","rowParentId":"R8-C3","colParentId":"R7-C4","matrixId":"demo"},
  {"id":"R8-C5","r":8,"c":5,"x":399.3,"y":186.5,"label":"9","rowParentId":"R8-C4","colParentId":"R7-C5","matrixId":"demo"},
  {"id":"R8-C6","r":8,"c":6,"x":559.3,"y":186.5,"label":"F11","rowParentId":"R8-C5","colParentId":"R7-C6","matrixId":"demo"},
  {"id":"R8-C7","r":8,"c":7,"x":719.3,"y":186.5,"label":"Bsp","rowParentId":"R8-C6","colParentId":"R7-C7","matrixId":"demo"},
  {"id":"R8-C8","r":8,"c":8,"x":918.0,"y":235.6,"disabled":true,"rowParentId":"R8-C7","colParentId":"R7-C8","matrixId":"demo"}
];

const NODE_RADIUS = 20;
const INITIAL_GAP = 80;
const COLORS = [
    '#FFB3BA', '#FFDFBA', '#D4AF37', '#BAFFC9', 
    '#BAE1FF', '#D1BAFF', '#FFBAF2', '#A0A0A0'
];

const GRID_SIZE = 8;
let nodes = [];
let camera = { x: 0, y: 0, scale: 1 };
let pointers = new Map();
let lastTouchDistance = 0;
let isDraggingNodes = false;
let isSelectionBox = false;
let selectionStart = { x: 0, y: 0 }, selectionEnd = { x: 0, y: 0 };
let dragStartX = 0, dragStartY = 0;
let initialNodesState = [];
let selectionHistory = [];
let hasMoved = false;
let tapTarget = null, tapTargetWasSelected = false, isSingleDragMode = false;

function initNodes() {
    const saved = localStorage.getItem('keyboard_matrix_nodes');
    if (saved) {
        try { 
            nodes = JSON.parse(saved); 
            if (nodes.length > 0 && nodes[0].matrixId === undefined) {
                const mid = Date.now().toString();
                nodes.forEach(n => n.matrixId = mid);
                saveNodes();
            }
            return; 
        } catch(e) {}
    }
    createMatrix(8, 8);
}

function createMatrix(rows, cols) {
    const matrixId = Date.now().toString();
    let startX = (window.innerWidth - (cols - 1) * INITIAL_GAP) / 2;
    let startY = (window.innerHeight - (rows - 1) * INITIAL_GAP) / 2;
    if (nodes.length > 0) {
        const maxX = Math.max(...nodes.map(n => n.x));
        const maxY = Math.max(...nodes.map(n => n.y));
        startX = maxX + INITIAL_GAP * 2; startY = maxY + INITIAL_GAP * 2;
    }
    const newNodes = [];
    for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
            newNodes.push({ 
                id: `M${matrixId}-R${r}-C${c}`, r, c, 
                x: startX + (c - 1) * INITIAL_GAP, 
                y: startY + (r - 1) * INITIAL_GAP, 
                selected: false, label: '', disabled: false,
                matrixId: matrixId, rowParentId: null, colParentId: null
            });
        }
    }
    for (let r = 1; r <= rows; r++) {
        const rNodes = newNodes.filter(n => n.r === r).sort((a,b) => a.c - b.c);
        for (let i = 1; i < rNodes.length; i++) rNodes[i].rowParentId = rNodes[i-1].id;
    }
    for (let c = 1; c <= cols; c++) {
        const cNodes = newNodes.filter(n => n.c === c).sort((a,b) => a.r - b.r);
        for (let i = 1; i < cNodes.length; i++) cNodes[i].colParentId = cNodes[i-1].id;
    }
    nodes = nodes.concat(newNodes);
    saveNodes();
}

function saveNodes() { localStorage.setItem('keyboard_matrix_nodes', JSON.stringify(nodes)); }

function isNodeConnectedToRoot(node) {
    if (node.disabled) return true;
    const mNodes = nodes.filter(n => n.matrixId === node.matrixId && !n.disabled);
    const checkPath = (parentKey, sortFn) => {
        let curr = node, visited = new Set();
        const lineNodes = mNodes.filter(n => n[parentKey === 'rowParentId' ? 'r' : 'c'] === node[parentKey === 'rowParentId' ? 'r' : 'c']);
        if (lineNodes.length === 0) return true;
        const root = [...lineNodes].sort(sortFn)[0];
        while (curr && !visited.has(curr.id)) {
            visited.add(curr.id);
            if (curr.id === root.id) return true;
            curr = nodes.find(n => n.id === curr[parentKey]);
        }
        return false;
    };
    return checkPath('rowParentId', (a,b) => a.c - b.c) && checkPath('colParentId', (a,b) => a.r - b.r);
}

function saveSelectionState() {
    selectionHistory.push(nodes.map(n => n.selected));
    if (selectionHistory.length > 20) selectionHistory.shift();
    UI.undoSelection.disabled = false;
}

function toWorld(x, y) { return { x: (x - camera.x) / camera.scale, y: (y - camera.y) / camera.scale }; }

function draw() {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(camera.x, camera.y); ctx.scale(camera.scale, camera.scale);

    const drawSegment = (p1, p2, isDashed, r_or_c_idx) => {
        if (!p1 || !p2 || p1.disabled || p2.disabled) return;
        const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;
        let intruder = null, minDist = NODE_RADIUS * 1.8;
        for (const node of nodes) {
            if (node === p1 || node === p2) continue;
            const d = Math.hypot(node.x - midX, node.y - midY);
            if (d < minDist) { minDist = d; intruder = node; }
        }
        ctx.beginPath();
        ctx.strokeStyle = COLORS[(r_or_c_idx - 1) % COLORS.length];
        if (isDashed) ctx.setLineDash([8, 4]); else ctx.setLineDash([]);
        if (intruder) {
            const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
            let nx = -dy / len, ny = dx / len;
            const dot = (intruder.x - midX) * nx + (intruder.y - midY) * ny;
            if (dot > 0) { nx = -nx; ny = -ny; }
            const intensity = Math.max(0, (NODE_RADIUS * 1.8) - minDist);
            const offset = NODE_RADIUS * 0.4 + intensity * 1.1;
            ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(midX + nx * offset, midY + ny * offset, p2.x, p2.y);
        } else { ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); }
        ctx.stroke();
    };

    ctx.lineWidth = 2;
    nodes.forEach(node => {
        if (node.disabled) return;
        if (node.rowParentId) drawSegment(node, nodes.find(n => n.id === node.rowParentId), false, node.r);
        if (node.colParentId) drawSegment(node, nodes.find(n => n.id === node.colParentId), true, node.c);
    });

    nodes.forEach(node => {
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2);
        ctx.globalAlpha = node.disabled ? 0.2 : 1.0;
        ctx.fillStyle = node.selected ? '#333' : '#fff'; ctx.fill();
        const isOrphan = !node.disabled && !isNodeConnectedToRoot(node);
        ctx.strokeStyle = isOrphan ? '#ff0000' : '#333';
        ctx.lineWidth = isOrphan ? 3 : 1; ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillStyle = node.selected ? '#fff' : '#333';
        ctx.font = '10px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const displayId = node.id.includes('-') ? node.id.split('-').slice(1).join('-') : node.id;
        if (node.label) { ctx.fillText(displayId, node.x, node.y - 7); ctx.fillText(node.label, node.x, node.y + 7); }
        else { ctx.fillText(displayId, node.x, node.y); }
        ctx.globalAlpha = 1.0;
    });

    const selectedNodes = nodes.filter(n => n.selected);
    UI.optimizeConnections.disabled = selectedNodes.length === 0;
    UI.deleteSelected.disabled = selectedNodes.length === 0;
    UI.resetPositions.disabled = selectedNodes.length === 0;
    UI.rotate180.disabled = selectedNodes.length === 0;
    UI.snapToGrid.disabled = selectedNodes.length === 0;
    UI.flipHorizontal.disabled = selectedNodes.length === 0;
    UI.cloneMatrix.disabled = selectedNodes.length === 0;

    if (selectedNodes.length === 1) {
        UI.labelContainer.style.display = 'flex';
        if (document.activeElement !== UI.nodeLabel) UI.nodeLabel.value = selectedNodes[0].label || '';
        UI.nodeDisabled.checked = !!selectedNodes[0].disabled;
    } else UI.labelContainer.style.display = 'none';

    ctx.restore();
    if (isSelectionBox) {
        const left = Math.min(selectionStart.x, selectionEnd.x), top = Math.min(selectionStart.y, selectionEnd.y);
        const width = Math.abs(selectionEnd.x - selectionStart.x), height = Math.abs(selectionEnd.y - selectionStart.y);
        const isCrossing = selectionEnd.x < selectionStart.x;
        ctx.strokeStyle = isCrossing ? 'rgba(0, 255, 0, 0.8)' : 'rgba(0, 100, 255, 0.8)';
        ctx.fillStyle = isCrossing ? 'rgba(0, 255, 0, 0.1)' : 'rgba(0, 100, 255, 0.1)';
        ctx.lineWidth = 1; ctx.fillRect(left, top, width, height); ctx.strokeRect(left, top, width, height);
    }
    requestAnimationFrame(draw);
}

// Event Listeners
canvas.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, e);
    const worldPos = toWorld(e.clientX, e.clientY);
    if (pointers.size === 1) {
        hasMoved = false;
        tapTarget = nodes.find(n => Math.hypot(n.x - worldPos.x, n.y - worldPos.y) < NODE_RADIUS);
        if (tapTarget) {
            isDraggingNodes = true; dragStartX = worldPos.x; dragStartY = worldPos.y;
            tapTargetWasSelected = tapTarget.selected;
            if (!nodes.some(n => n.selected) && !tapTargetWasSelected) { isSingleDragMode = true; tapTarget.selected = true; }
            else { isSingleDragMode = false; if (!tapTarget.selected) tapTarget.selected = true; }
            initialNodesState = nodes.map(n => ({ x: n.x, y: n.y, selected: n.selected }));
        } else { isSelectionBox = true; selectionStart = { x: e.clientX, y: e.clientY }; selectionEnd = { x: e.clientX, y: e.clientY }; }
    } else if (pointers.size === 2) {
        isDraggingNodes = false; isSelectionBox = false;
        const pts = Array.from(pointers.values());
        lastTouchDistance = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
    }
});

canvas.addEventListener('pointermove', e => {
    const prevPointer = pointers.get(e.pointerId); if (!prevPointer) return;
    const dx_screen = e.clientX - prevPointer.clientX, dy_screen = e.clientY - prevPointer.clientY;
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
        const worldBefore = toWorld(midX, midY); camera.scale *= zoomFactor; const worldAfter = toWorld(midX, midY);
        camera.x += (worldAfter.x - worldBefore.x) * camera.scale; camera.y += (worldAfter.y - worldBefore.y) * camera.scale;
        camera.x += dx_screen; camera.y += dy_screen; lastTouchDistance = currentDist;
    }
});

canvas.addEventListener('pointerup', e => {
    if (pointers.size === 1) {
        if (tapTarget) {
            if (!hasMoved) { saveSelectionState(); tapTarget.selected = !tapTargetWasSelected; }
            else if (isSingleDragMode) { tapTarget.selected = false; }
            saveNodes();
        } else if (isSelectionBox) {
            if (!hasMoved) { saveSelectionState(); nodes.forEach(n => n.selected = false); }
            else {
                saveSelectionState();
                const wStart = toWorld(selectionStart.x, selectionStart.y), wEnd = toWorld(selectionEnd.x, selectionEnd.y);
                const left = Math.min(wStart.x, wEnd.x), right = Math.max(wStart.x, wEnd.x), top = Math.min(wStart.y, wEnd.y), bottom = Math.max(wStart.y, wEnd.y);
                const isCrossing = selectionEnd.x < selectionStart.x;
                nodes.forEach(n => {
                    const inRect = isCrossing ? (n.x + NODE_RADIUS > left && n.x - NODE_RADIUS < right && n.y + NODE_RADIUS > top && n.y - NODE_RADIUS < bottom) : (n.x - NODE_RADIUS > left && n.x + NODE_RADIUS < right && n.y - NODE_RADIUS > top && n.y + NODE_RADIUS < bottom);
                    if (inRect) n.selected = !n.selected;
                });
            }
            saveNodes();
        }
    }
    pointers.delete(e.pointerId); isDraggingNodes = false; isSelectionBox = false; tapTarget = null;
});

// UI Handlers
UI.menuBtn.onclick = (e) => { e.stopPropagation(); UI.menuDropdown.classList.toggle('show'); };
window.onclick = () => { UI.menuDropdown.classList.remove('show'); };

UI.helpBtn.onclick = () => UI.helpModal.style.display = 'flex';
UI.closeHelp.onclick = () => UI.helpModal.style.display = 'none';

UI.startDemo.onclick = () => {
    UI.helpModal.style.display = 'none';
    nodes = [];
    camera = { x: window.innerWidth / 2, y: window.innerHeight / 2, scale: 0.8 }; // Сброс камеры для видимости демо
    
    const matrixId = "demo";
    // Центрируем начальную сетку
    const startX = -(8 * INITIAL_GAP) / 4;
    const startY = -(8 * INITIAL_GAP) / 4;
    
    for (let r = 1; r <= 8; r++) {
        for (let c = 1; c <= 8; c++) {
            nodes.push({ 
                id: `M${matrixId}-R${r}-C${c}`, r, c, 
                x: startX + (c - 1) * INITIAL_GAP, 
                y: startY + (r - 1) * INITIAL_GAP, 
                selected: false, label: '', disabled: false,
                matrixId: matrixId, rowParentId: null, colParentId: null
            });
        }
    }
    
    // Дефолтные связи для анимации
    for (let r = 1; r <= 8; r++) {
        const rNodes = nodes.filter(n => n.r === r).sort((a,b) => a.c - b.c);
        for (let i = 1; i < rNodes.length; i++) rNodes[i].rowParentId = rNodes[i-1].id;
    }
    for (let c = 1; c <= 8; c++) {
        const cNodes = nodes.filter(n => n.c === c).sort((a,b) => a.r - b.r);
        for (let i = 1; i < cNodes.length; i++) cNodes[i].colParentId = cNodes[i-1].id;
    }

    const duration = 16000; // 16 seconds
    const startDelay = 1500; // 1.5s pause at start
    const startTime = performance.now() + startDelay;
    const startPos = nodes.map(n => ({ x: n.x, y: n.y }));

    const animate = (time) => {
        if (time < startTime) {
            requestAnimationFrame(animate);
            return;
        }
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = progress; // Linear movement

        nodes.forEach((node, i) => {
            const target = DEMO_DATA.find(d => d.id === `R${node.r}-C${node.c}`);
            if (target) {
                node.x = startPos[i].x + (target.x - startPos[i].x) * ease;
                node.y = startPos[i].y + (target.y - startPos[i].y) * ease;
                if (progress === 1) {
                    node.label = target.label || '';
                    node.disabled = !!target.disabled;
                    node.rowParentId = target.rowParentId ? `Mdemo-${target.rowParentId}` : null;
                    node.colParentId = target.colParentId ? `Mdemo-${target.colParentId}` : null;
                }
            }
        });

        if (progress < 1) requestAnimationFrame(animate);
        else saveNodes();
    };
    requestAnimationFrame(animate);
};

UI.addMatrix.onclick = () => {
    const r = parseInt(prompt("Rows?", "8")); const c = parseInt(prompt("Cols?", "8"));
    if (r > 0 && c > 0) createMatrix(r, c);
};

UI.cloneMatrix.onclick = () => {
    const sel = nodes.find(n => n.selected);
    if (!sel) return;
    const mid = sel.matrixId;
    const nodesToClone = nodes.filter(n => n.matrixId === mid);
    
    const newMid = Date.now().toString();
    const maxX = Math.max(...nodes.map(n => n.x));
    const minX = Math.min(...nodesToClone.map(n => n.x));
    const offsetX = maxX - minX + INITIAL_GAP * 2;

    const clones = nodesToClone.map(n => ({
        ...n,
        id: n.id.replace(mid, newMid),
        matrixId: newMid,
        x: n.x + offsetX,
        selected: false,
        rowParentId: n.rowParentId ? n.rowParentId.replace(mid, newMid) : null,
        colParentId: n.colParentId ? n.colParentId.replace(mid, newMid) : null
    }));

    nodes = nodes.concat(clones);
    saveNodes();
};

UI.deleteSelected.onclick = () => { if (confirm("Delete selected?")) { nodes = nodes.filter(n => !n.selected); saveNodes(); } };

UI.flipHorizontal.onclick = () => {
    const sel = nodes.filter(n => n.selected);
    if (sel.length < 2) return;
    const minX = Math.min(...sel.map(n => n.x)), maxX = Math.max(...sel.map(n => n.x));
    const midX = (minX + maxX) / 2;
    sel.forEach(n => { n.x = 2 * midX - n.x; });
    saveNodes();
};

UI.optimizeConnections.onclick = () => {
    const affectedMatrices = new Set(nodes.filter(n => n.selected).map(n => n.matrixId));
    affectedMatrices.forEach(mid => {
        const mNodes = nodes.filter(n => n.matrixId === mid && !n.disabled);
        const rows = new Set(nodes.filter(n => n.selected && n.matrixId === mid).map(n => n.r));
        const cols = new Set(nodes.filter(n => n.selected && n.matrixId === mid).map(n => n.c));
        const optimize = (lineNodes, key) => {
            if (lineNodes.length < 2) return;
            const root = [...lineNodes].sort((a,b) => parseInt(a.id.match(/R(\d+)/)[1]) - parseInt(b.id.match(/R(\d+)/)[1]) || parseInt(a.id.match(/C(\d+)/)[1]) - parseInt(b.id.match(/C(\d+)/)[1]))[0];
            let conn = [root], unconn = lineNodes.filter(n => n !== root);
            lineNodes.forEach(n => { if (n !== root) n[key] = null; });
            while (unconn.length > 0) {
                let bestD = Infinity, bestUIdx = -1, bestP = null;
                unconn.forEach((u, uI) => { conn.forEach(c => { const d = Math.hypot(u.x - c.x, u.y - c.y); if (d < bestD) { bestD = d; bestUIdx = uI; bestP = c; } }); });
                if (bestUIdx !== -1) { const child = unconn[bestUIdx]; child[key] = bestP.id; conn.push(child); unconn.splice(bestUIdx, 1); } else break;
            }
        };
        rows.forEach(r => optimize(mNodes.filter(n => n.r === r), 'rowParentId'));
        cols.forEach(c => optimize(mNodes.filter(n => n.c === c), 'colParentId'));
    });
    saveNodes();
};

UI.resetPositions.onclick = () => {
    const sel = nodes.filter(n => n.selected); if (sel.length === 0) return;
    const minX = Math.min(...sel.map(n => n.x)), minY = Math.min(...sel.map(n => n.y));
    const startR = Math.min(...sel.map(n => n.r)), startC = Math.min(...sel.map(n => n.c));
    sel.forEach(n => { n.x = minX + (n.c - startC) * INITIAL_GAP; n.y = minY + (n.r - startR) * INITIAL_GAP; });
    saveNodes();
};

UI.toggleFullscreen.onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
};

UI.invertSelection.onclick = () => { saveSelectionState(); nodes.forEach(n => n.selected = !n.selected); saveNodes(); };
UI.undoSelection.onclick = () => { if (selectionHistory.length > 0) { const s = selectionHistory.pop(); nodes.forEach((n, i) => n.selected = s[i]); if (!selectionHistory.length) UI.undoSelection.disabled = true; saveNodes(); } };
UI.rotate180.onclick = () => {
    const sel = nodes.filter(n => n.selected); if (sel.length < 2) return;
    let sx = 0, sy = 0; sel.forEach(n => { sx += n.x; sy += n.y; });
    const cx = sx / sel.length, cy = sy / sel.length;
    sel.forEach(n => { n.x = 2 * cx - n.x; n.y = 2 * cy - n.y; });
    saveNodes();
};
UI.snapToGrid.onclick = () => {
    const s = INITIAL_GAP / 5;
    nodes.forEach(n => { if (n.selected) { n.x = Math.round(n.x / s) * s; n.y = Math.round(n.y / s) * s; } });
    saveNodes();
};
UI.exportJSON.onclick = () => {
    const d = JSON.stringify(nodes, null, 2); const b = new Blob([d], { type: 'application/json' });
    const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = `kb.json`; a.click();
};
UI.importJSON.onclick = () => UI.fileInput.click();
UI.fileInput.onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = (e) => { try { const d = JSON.parse(e.target.result); nodes = d; saveNodes(); location.reload(); } catch(err) { alert('Err'); } };
    r.readAsText(f);
};
UI.nodeLabel.oninput = () => { const sel = nodes.filter(n => n.selected); if (sel.length === 1) { sel[0].label = UI.nodeLabel.value; saveNodes(); } };
UI.nodeDisabled.onchange = () => { const sel = nodes.filter(n => n.selected); if (sel.length === 1) { sel[0].disabled = UI.nodeDisabled.checked; saveNodes(); } };

initNodes(); draw();