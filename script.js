const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const UI = {
    resetSelection: document.getElementById('resetSelection'),
    invertSelection: document.getElementById('invertSelection'),
    rotate180: document.getElementById('rotate180'),
    resetPositions: document.getElementById('resetPositions')
};

// Константы
const GRID_SIZE = 8;
const NODE_RADIUS = 20;
const INITIAL_GAP = 80;

const COLORS = [
    '#FFB3BA', // Row/Col 1 - Pastel Red
    '#FFDFBA', // Row/Col 2 - Pastel Orange
    '#D4AF37', // Row/Col 3 - Muted Gold (Better visibility)
    '#BAFFC9', // Row/Col 4 - Pastel Green
    '#BAE1FF', // Row/Col 5 - Pastel Blue
    '#D1BAFF', // Row/Col 6 - Pastel Purple
    '#FFBAF2', // Row/Col 7 - Pastel Pink
    '#A0A0A0'  // Row/Col 8 - Muted Grey (Darker for contrast)
];

// Состояние
let nodes = [];
let camera = { x: 0, y: 0, scale: 1 };
let pointers = new Map();
let lastTouchDistance = 0;
let isDraggingNodes = false;
let dragStartX = 0;
let dragStartY = 0;
let initialNodesState = [];
let hasMoved = false;

// Инициализация узлов
function initNodes() {
    const saved = localStorage.getItem('keyboard_matrix_nodes');
    if (saved) {
        try {
            nodes = JSON.parse(saved);
            return;
        } catch(e) { console.error("Error loading nodes", e); }
    }
    resetToGrid();
}

function resetToGrid() {
    nodes = [];
    const startX = (window.innerWidth - (GRID_SIZE - 1) * INITIAL_GAP) / 2;
    const startY = (window.innerHeight - (GRID_SIZE - 1) * INITIAL_GAP) / 2;

    for (let r = 1; r <= GRID_SIZE; r++) {
        for (let c = 1; c <= GRID_SIZE; c++) {
            nodes.push({
                id: `R${r}-C${c}`,
                r, c,
                x: startX + (c - 1) * INITIAL_GAP,
                y: startY + (r - 1) * INITIAL_GAP,
                selected: false
            });
        }
    }
    saveNodes();
}

function saveNodes() {
    localStorage.setItem('keyboard_matrix_nodes', JSON.stringify(nodes));
}

function toWorld(x, y) {
    return {
        x: (x - camera.x) / camera.scale,
        y: (y - camera.y) / camera.scale
    };
}

function draw() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.scale, camera.scale);

    // 1. Отрисовка линий
    ctx.lineWidth = 2; // Сделаем линии чуть толще для лучшей видимости цвета

    // Ряды (Rows) - Сплошные
    for (let r = 1; r <= GRID_SIZE; r++) {
        const rowNodes = nodes.filter(n => n.r === r).sort((a, b) => a.c - b.c);
        if (rowNodes.length > 0) {
            ctx.beginPath();
            ctx.setLineDash([]);
            ctx.strokeStyle = COLORS[r - 1]; // Цвет ряда
            ctx.moveTo(rowNodes[0].x, rowNodes[0].y);
            for (let i = 1; i < rowNodes.length; i++) {
                ctx.lineTo(rowNodes[i].x, rowNodes[i].y);
            }
            ctx.stroke();
        }
    }

    // Столбцы (Cols) - Пунктирные
    for (let c = 1; c <= GRID_SIZE; c++) {
        const colNodesSorted = nodes.filter(n => n.c === c).sort((a, b) => a.r - b.r);
        if (colNodesSorted.length > 0) {
            ctx.beginPath();
            ctx.setLineDash([8, 4]); // Более выразительный пунктир
            ctx.strokeStyle = COLORS[c - 1]; // Цвет столбца
            ctx.moveTo(colNodesSorted[0].x, colNodesSorted[0].y);
            for (let i = 1; i < colNodesSorted.length; i++) {
                ctx.lineTo(colNodesSorted[i].x, colNodesSorted[i].y);
            }
            ctx.stroke();
        }
    }

    // 2. Отрисовка узлов
    nodes.forEach(node => {
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2);
        
        ctx.fillStyle = node.selected ? '#333' : '#fff';
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.stroke();

        ctx.fillStyle = node.selected ? '#fff' : '#333';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.id, node.x, node.y);
    });

    ctx.restore();
    requestAnimationFrame(draw);
}

// Обработка ввода
let tapTarget = null;
let tapTargetWasSelected = false;
let isSingleDragMode = false;

canvas.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, e);
    const worldPos = toWorld(e.clientX, e.clientY);
    
    if (pointers.size === 1) {
        hasMoved = false;
        tapTarget = nodes.find(n => 
            Math.hypot(n.x - worldPos.x, n.y - worldPos.y) < NODE_RADIUS
        );

        if (tapTarget) {
            isDraggingNodes = true;
            dragStartX = worldPos.x;
            dragStartY = worldPos.y;
            
            tapTargetWasSelected = tapTarget.selected;
            const anySelected = nodes.some(n => n.selected);
            
            if (!anySelected && !tapTargetWasSelected) {
                isSingleDragMode = true;
                tapTarget.selected = true;
            } else {
                isSingleDragMode = false;
                if (!tapTarget.selected) tapTarget.selected = true;
            }
            
            initialNodesState = nodes.map(n => ({ x: n.x, y: n.y, selected: n.selected }));
        } else {
            isDraggingNodes = false;
        }
    } else if (pointers.size === 2) {
        isDraggingNodes = false;
        const pts = Array.from(pointers.values());
        lastTouchDistance = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
    }
});

canvas.addEventListener('pointermove', e => {
    const prevPointer = pointers.get(e.pointerId);
    if (!prevPointer) return;
    
    const dx_screen = e.clientX - prevPointer.clientX;
    const dy_screen = e.clientY - prevPointer.clientY;
    pointers.set(e.pointerId, e);

    if (pointers.size === 1) {
        const worldPos = toWorld(e.clientX, e.clientY);
        const dx = worldPos.x - dragStartX;
        const dy = worldPos.y - dragStartY;

        if (isDraggingNodes) {
            if (Math.hypot(dx, dy) > 5) hasMoved = true;
            nodes.forEach((node, i) => {
                if (initialNodesState[i].selected) {
                    node.x = initialNodesState[i].x + dx;
                    node.y = initialNodesState[i].y + dy;
                }
            });
        }
    } else if (pointers.size === 2) {
        hasMoved = true;
        const pts = Array.from(pointers.values());
        const currentDist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
        
        const zoomFactor = currentDist / lastTouchDistance;
        const midX = (pts[0].clientX + pts[1].clientX) / 2;
        const midY = (pts[0].clientY + pts[1].clientY) / 2;
        
        const worldBefore = toWorld(midX, midY);
        camera.scale *= zoomFactor;
        const worldAfter = toWorld(midX, midY);
        
        camera.x += (worldAfter.x - worldBefore.x) * camera.scale;
        camera.y += (worldAfter.y - worldBefore.y) * camera.scale;
        
        camera.x += dx_screen;
        camera.y += dy_screen;

        lastTouchDistance = currentDist;
    }
});

canvas.addEventListener('pointerup', e => {
    if (pointers.size === 1 && tapTarget) {
        if (!hasMoved) {
            tapTarget.selected = !tapTargetWasSelected;
        } else if (isSingleDragMode) {
            tapTarget.selected = false;
        }
        saveNodes();
    }
    
    if (isDraggingNodes && hasMoved) {
        saveNodes();
    }

    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastTouchDistance = 0;
    isDraggingNodes = false;
    tapTarget = null;
});

UI.resetSelection.onclick = () => {
    nodes.forEach(n => n.selected = false);
    saveNodes();
};

UI.invertSelection.onclick = () => {
    nodes.forEach(n => n.selected = !n.selected);
    saveNodes();
};

UI.rotate180.onclick = () => {
    const selectedNodes = nodes.filter(n => n.selected);
    if (selectedNodes.length < 2) return;

    // 1. Находим геометрический центр
    let sumX = 0, sumY = 0;
    selectedNodes.forEach(n => {
        sumX += n.x;
        sumY += n.y;
    });
    const cx = sumX / selectedNodes.length;
    const cy = sumY / selectedNodes.length;

    // 2. Поворачиваем на 180 (зеркалим относительно центра)
    selectedNodes.forEach(n => {
        n.x = 2 * cx - n.x;
        n.y = 2 * cy - n.y;
    });

    saveNodes();
};

UI.resetPositions.onclick = () => {
    if (confirm('Сбросить все позиции?')) {
        resetToGrid();
    }
};

initNodes();
draw();
