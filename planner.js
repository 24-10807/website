/* ==========================================================================
   DREAM HOUSE PLANNER MODULE (WITH UPGRADED FLEXIBLE DESIGN WORKSPACE)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    setupPlanner();
});

function setupPlanner() {
    const workspace = document.getElementById('design-workspace');
    const gridLayer = document.getElementById('grid-layer');
    const roomsLayer = document.getElementById('rooms-layer');
    const canvasStatus = document.getElementById('canvas-status');
    const aiFeedbackBox = document.getElementById('ai-feedback-box');
    
    // Tools & Action Buttons
    const roomSelectors = document.querySelectorAll('.room-selector-item');
    const furnStampBtns = document.querySelectorAll('.furn-stamp-btn');
    const btnSave = document.getElementById('btn-save-plan');
    const btnExport = document.getElementById('btn-export-plan');
    const btnClear = document.getElementById('btn-clear-plan');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');

    // Upgraded Custom Layout Options
    const btnToggleWallBrush = document.getElementById('btn-toggle-wall-brush');
    const customRoomNameInput = document.getElementById('custom-room-name');
    const customRoomColorSelect = document.getElementById('custom-room-color');
    const customRoomWInput = document.getElementById('custom-room-w');
    const customRoomHInput = document.getElementById('custom-room-h');
    const btnCreateCustomRoom = document.getElementById('btn-create-custom-room');

    // State Variables
    let activeFurnitureStamp = null;
    let placedRooms = []; // Array of room objects
    let selectedRoomId = null;
    let currentIdCounter = 0;
    
    // Wall Brush States
    let wallBrushActive = false;
    let isDrawingWalls = false;
    let wallCells = []; // Registry of active wall cells in "col-row" format
    
    // Grid Configurations (20 columns x 12 rows, each cell is 40px)
    const GRID_COLS = 20;
    const GRID_ROWS = 12;
    const CELL_SIZE = 40; // in pixels
    let zoomLevel = 1.0;

    // Room Configurations (Default Width & Height in grid units)
    const roomTemplates = {
        bedroom: { name: '침실 (Bedroom)', w: 4, h: 3, color: '#3b82f6' },
        living: { name: '거실 (Living)', w: 6, h: 4, color: '#10b981' },
        music: { name: '음악 스튜디오', w: 4, h: 3, color: '#ec4899' },
        cat: { name: '레오 캣룸', w: 3, h: 3, color: '#a855f7' },
        gym: { name: '홈트 짐 (Gym)', w: 4, h: 3, color: '#f59e0b' },
        terrace: { name: '테라스 & 정원', w: 5, h: 3, color: '#14b8a6' }
    };

    const colorMappings = {
        bedroom: '#3b82f6',
        living: '#10b981',
        music: '#ec4899',
        cat: '#a855f7',
        gym: '#f59e0b',
        terrace: '#14b8a6'
    };

    const furnitureLabels = {
        bed: '🛌 침대',
        sofa: '🛋️ 소파',
        basketball: '🏀 농구골대',
        cattower: '🐱 캣타워',
        piano: '🎹 피아노',
        plant: '🌿 식물'
    };

    // Initialize Grid Cells
    function initializeGrid() {
        if (!gridLayer) return;
        gridLayer.innerHTML = '';
        gridLayer.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
        gridLayer.style.gridTemplateRows = `repeat(${GRID_ROWS}, 1fr)`;
        
        for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
                const cell = document.createElement('div');
                cell.classList.add('grid-cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                // Mouse listeners for drawing custom walls
                cell.addEventListener('mousedown', (e) => {
                    if (wallBrushActive) {
                        isDrawingWalls = true;
                        toggleWallCell(c, r, cell);
                    }
                });
                
                cell.addEventListener('mouseenter', () => {
                    if (wallBrushActive && isDrawingWalls) {
                        toggleWallCell(c, r, cell);
                    }
                });

                gridLayer.appendChild(cell);
            }
        }

        // Global mouseup to stop drawing walls
        document.addEventListener('mouseup', () => {
            if (isDrawingWalls) {
                isDrawingWalls = false;
                analyzeLayout();
            }
        });
    }

    initializeGrid();
    loadDraft();

    /* ==========================================================================
       WALL BRUSH & DYNAMIC SPATIAL WALL DRAWING
       ========================================================================== */
    if (btnToggleWallBrush) {
        btnToggleWallBrush.addEventListener('click', () => {
            wallBrushActive = !wallBrushActive;
            
            if (wallBrushActive) {
                btnToggleWallBrush.innerHTML = '<i class="fa-solid fa-eraser"></i> 벽면 그리기 브러쉬: ON';
                btnToggleWallBrush.style.background = 'rgba(0, 240, 255, 0.35)';
                btnToggleWallBrush.style.boxShadow = '0 0 10px rgba(0, 240, 255, 0.4)';
                canvasStatus.textContent = '브러쉬 ON: 격자를 마우스로 누르고 쓸면 커스텀 벽체(Wall)가 그려집니다.';
                
                // Clear any active stamps to avoid conflict
                activeFurnitureStamp = null;
                furnStampBtns.forEach(b => b.classList.remove('active'));
            } else {
                btnToggleWallBrush.innerHTML = '<i class="fa-solid fa-paint-brush"></i> 벽면 그리기 브러쉬: OFF';
                btnToggleWallBrush.style.background = 'rgba(0, 240, 255, 0.15)';
                btnToggleWallBrush.style.boxShadow = 'none';
                canvasStatus.textContent = '브러쉬 OFF. 드래그 앤 드롭으로 방을 배치하세요.';
            }
        });
    }

    function toggleWallCell(col, row, cellEl) {
        const coord = `${col}-${row}`;
        const idx = wallCells.indexOf(coord);
        
        if (idx === -1) {
            wallCells.push(coord);
            cellEl.classList.add('wall-active');
        } else {
            wallCells.splice(idx, 1);
            cellEl.classList.remove('wall-active');
        }
    }

    function redrawWalls() {
        document.querySelectorAll('.grid-cell').forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            const coord = `${c}-${r}`;
            
            if (wallCells.includes(coord)) {
                cell.classList.add('wall-active');
            } else {
                cell.classList.remove('wall-active');
            }
        });
    }

    /* ==========================================================================
       CUSTOM ROOM GENERATOR (INFINITE FREEDOM SEED)
       ========================================================================== */
    if (btnCreateCustomRoom) {
        btnCreateCustomRoom.addEventListener('click', () => {
            let name = customRoomNameInput.value.trim();
            const colorKey = customRoomColorSelect.value;
            let w = parseInt(customRoomWInput.value);
            let h = parseInt(customRoomHInput.value);

            if (!name) name = '나만의 특별 공간';
            if (isNaN(w) || w < 2 || w > 10) w = 4;
            if (isNaN(h) || h < 2 || h > 10) h = 3;

            // Center of grid positioning
            const col = Math.max(0, Math.floor((GRID_COLS - w) / 2));
            const row = Math.max(0, Math.floor((GRID_ROWS - h) / 2));

            const customRoomId = `custom-room-${Date.now()}-${currentIdCounter++}`;
            const roomObj = {
                id: customRoomId,
                type: colorKey, // bedroom, living, etc
                name: name,
                col: col,
                row: row,
                w: w,
                h: h,
                color: colorMappings[colorKey],
                furniture: []
            };

            placedRooms.push(roomObj);
            renderRoomElement(roomObj);
            selectRoom(customRoomId);
            analyzeLayout();
            
            customRoomNameInput.value = ''; // Reset input
            canvasStatus.textContent = `커스텀 방 [${name}]이 격자 중앙에 배치되었습니다.`;
        });
    }

    /* ==========================================================================
       DRAG AND DROP - SELECTING & PLACING ROOMS
       ========================================================================== */
    roomSelectors.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            const roomType = item.getAttribute('data-room');
            e.dataTransfer.setData('text/plain', roomType);
            canvasStatus.textContent = '방을 놓을 위치로 마우스를 움직이세요.';
        });
    });

    workspace.addEventListener('dragover', (e) => {
        e.preventDefault();
        const cell = getCellUnderMouse(e);
        if (cell) {
            highlightGridCells(cell.col, cell.row);
        }
    });

    workspace.addEventListener('dragleave', () => {
        clearGridHighlight();
    });

    workspace.addEventListener('drop', (e) => {
        e.preventDefault();
        clearGridHighlight();
        const roomType = e.dataTransfer.getData('text/plain');
        
        if (!roomTemplates[roomType]) return;

        const cell = getCellUnderMouse(e);
        if (cell) {
            const template = roomTemplates[roomType];
            let col = Math.min(cell.col, GRID_COLS - template.w);
            let row = Math.min(cell.row, GRID_ROWS - template.h);
            col = Math.max(0, col);
            row = Math.max(0, row);

            createRoom(roomType, col, row);
            canvasStatus.textContent = `신규 방 [${template.name}] 이(가) 설계에 추가되었습니다.`;
        }
    });

    function getCellUnderMouse(e) {
        const rect = workspace.getBoundingClientRect();
        const x = (e.clientX - rect.left) / zoomLevel;
        const y = (e.clientY - rect.top) / zoomLevel;
        
        const col = Math.floor(x / CELL_SIZE);
        const row = Math.floor(y / CELL_SIZE);
        
        if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
            return { col, row };
        }
        return null;
    }

    function highlightGridCells(startCol, startRow) {
        clearGridHighlight();
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            if (c >= startCol && c < startCol + 3 && r >= startRow && r < startRow + 3) {
                cell.classList.add('drag-over');
            }
        });
    }

    function clearGridHighlight() {
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach(cell => cell.classList.remove('drag-over'));
    }

    /* ==========================================================================
       ROOM LIFE CYCLE & RENDERING
       ========================================================================== */
    function createRoom(type, col, row, width = null, height = null, furniture = [], id = null) {
        const template = roomTemplates[type];
        const roomW = width || template.w;
        const roomH = height || template.h;
        const roomId = id || `room-${Date.now()}-${currentIdCounter++}`;

        const roomObj = {
            id: roomId,
            type: type,
            name: template.name,
            col: col,
            row: row,
            w: roomW,
            h: roomH,
            color: template.color,
            furniture: furniture
        };

        placedRooms.push(roomObj);
        renderRoomElement(roomObj);
        selectRoom(roomId);
        analyzeLayout();
    }

    function renderRoomElement(room) {
        const roomDiv = document.createElement('div');
        roomDiv.classList.add('placed-room', `room-box-${room.type}`);
        roomDiv.id = room.id;
        
        updateRoomPosition(roomDiv, room);

        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.width = '100%';

        const titleSpan = document.createElement('h5');
        titleSpan.innerHTML = getRoomIcon(room.type) + ` ` + room.name;

        const actionBox = document.createElement('div');
        actionBox.classList.add('room-actions');

        // Rotate Button
        const btnRotate = document.createElement('button');
        btnRotate.classList.add('room-act-btn');
        btnRotate.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i>';
        btnRotate.title = '방향 전환 (회전)';
        btnRotate.addEventListener('click', (e) => {
            e.stopPropagation();
            rotateRoom(room.id);
        });

        // Resize Size Cycle Button
        const btnResize = document.createElement('button');
        btnResize.classList.add('room-act-btn');
        btnResize.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>';
        btnResize.title = '크기 변경';
        btnResize.addEventListener('click', (e) => {
            e.stopPropagation();
            cycleRoomSize(room.id);
        });

        // Delete Button
        const btnDelete = document.createElement('button');
        btnDelete.classList.add('room-act-btn');
        btnDelete.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        btnDelete.style.background = 'rgba(239, 68, 68, 0.4)';
        btnDelete.title = '제거';
        btnDelete.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteRoom(room.id);
        });

        actionBox.appendChild(btnRotate);
        actionBox.appendChild(btnResize);
        actionBox.appendChild(btnDelete);
        header.appendChild(titleSpan);
        header.appendChild(actionBox);

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('room-content');
        
        const footer = document.createElement('div');
        footer.classList.add('room-dimensions');
        footer.textContent = `${room.w * 3}m × ${room.h * 3}m (가상)`;

        roomDiv.appendChild(header);
        roomDiv.appendChild(contentDiv);
        roomDiv.appendChild(footer);

        roomsLayer.appendChild(roomDiv);

        renderFurniture(roomDiv, room);

        roomDiv.addEventListener('mousedown', (e) => {
            selectRoom(room.id);
            startMovingRoom(e, roomDiv, room);
        });
    }

    function getRoomIcon(type) {
        switch (type) {
            case 'bedroom': return '<i class="fa-solid fa-bed"></i>';
            case 'living': return '<i class="fa-solid fa-couch"></i>';
            case 'music': return '<i class="fa-solid fa-microphone-lines"></i>';
            case 'cat': return '<i class="fa-solid fa-cat"></i>';
            case 'gym': return '<i class="fa-solid fa-dumbbell"></i>';
            case 'terrace': return '<i class="fa-solid fa-tree"></i>';
            default: return '<i class="fa-solid fa-door-open"></i>';
        }
    }

    function updateRoomPosition(el, room) {
        el.style.left = `${room.col * CELL_SIZE}px`;
        el.style.top = `${room.row * CELL_SIZE}px`;
        el.style.width = `${room.w * CELL_SIZE}px`;
        el.style.height = `${room.h * CELL_SIZE}px`;
        
        const dims = el.querySelector('.room-dimensions');
        if (dims) {
            dims.textContent = `${room.w * 3}m × ${room.h * 3}m (가상)`;
        }
    }

    /* ==========================================================================
       ROOM EDIT ACTIONS (ROTATE, RESIZE, DELETE, MOVE)
       ========================================================================== */
    function rotateRoom(id) {
        const room = placedRooms.find(r => r.id === id);
        if (!room) return;

        const temp = room.w;
        room.w = room.h;
        room.h = temp;

        room.col = Math.min(room.col, GRID_COLS - room.w);
        room.row = Math.min(room.row, GRID_ROWS - room.h);
        room.col = Math.max(0, room.col);
        room.row = Math.max(0, room.row);

        const el = document.getElementById(id);
        if (el) {
            updateRoomPosition(el, room);
        }
        analyzeLayout();
    }

    function cycleRoomSize(id) {
        const room = placedRooms.find(r => r.id === id);
        if (!room) return;

        if (room.w === 3 && room.h === 2 || room.w === 2 && room.h === 3) {
            room.w = 4; room.h = 3;
        } else if (room.w === 4 && room.h === 3 || room.w === 3 && room.h === 4) {
            room.w = 6; room.h = 4;
        } else {
            room.w = 3; room.h = 2;
        }

        room.col = Math.min(room.col, GRID_COLS - room.w);
        room.row = Math.min(room.row, GRID_ROWS - room.h);
        room.col = Math.max(0, room.col);
        room.row = Math.max(0, room.row);

        const el = document.getElementById(id);
        if (el) {
            updateRoomPosition(el, room);
        }
        analyzeLayout();
    }

    function deleteRoom(id) {
        placedRooms = placedRooms.filter(r => r.id !== id);
        const el = document.getElementById(id);
        if (el) {
            el.remove();
        }
        if (selectedRoomId === id) {
            selectedRoomId = null;
            canvasStatus.textContent = '방을 선택하거나 새 방을 추가하세요.';
        }
        analyzeLayout();
    }

    function selectRoom(id) {
        selectedRoomId = id;
        document.querySelectorAll('.placed-room').forEach(el => {
            el.classList.remove('selected');
        });
        
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('selected');
            const room = placedRooms.find(r => r.id === id);
            canvasStatus.textContent = `[${room.name}] 방이 활성화되었습니다. 소품 스탬프를 찍을 수 있습니다.`;
        }
    }

    function startMovingRoom(e, el, room) {
        if (e.target.closest('.room-actions')) return;

        e.preventDefault();
        const rect = workspace.getBoundingClientRect();
        
        const startX = (e.clientX - rect.left) / zoomLevel - (room.col * CELL_SIZE);
        const startY = (e.clientY - rect.top) / zoomLevel - (room.row * CELL_SIZE);

        function mouseMoveHandler(moveEvent) {
            const mouseX = (moveEvent.clientX - rect.left) / zoomLevel;
            const mouseY = (moveEvent.clientY - rect.top) / zoomLevel;

            let newCol = Math.round((mouseX - startX) / CELL_SIZE);
            let newRow = Math.round((mouseY - startY) / CELL_SIZE);

            newCol = Math.min(newCol, GRID_COLS - room.w);
            newRow = Math.min(newRow, GRID_ROWS - room.h);
            newCol = Math.max(0, newCol);
            newRow = Math.max(0, newRow);

            room.col = newCol;
            room.row = newRow;

            updateRoomPosition(el, room);
        }

        function mouseUpHandler() {
            document.removeEventListener('mousemove', mouseMoveHandler);
            document.removeEventListener('mouseup', mouseUpHandler);
            analyzeLayout();
        }

        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    }

    /* ==========================================================================
       FURNITURE STAMP IMPLEMENTATION
       ========================================================================== */
    furnStampBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const stampType = btn.getAttribute('data-furn');
            
            if (activeFurnitureStamp === stampType) {
                activeFurnitureStamp = null;
                btn.classList.remove('active');
                canvasStatus.textContent = '가구 배치 모드 해제.';
            } else {
                furnStampBtns.forEach(b => b.classList.remove('active'));
                activeFurnitureStamp = stampType;
                btn.classList.add('active');
                canvasStatus.textContent = `가구 스탬프 [${furnitureLabels[stampType]}] 선택됨. 활성화된 방을 클릭하세요.`;
                
                // Disable wall brush to prevent overlapping operations
                if (wallBrushActive && btnToggleWallBrush) {
                    btnToggleWallBrush.click();
                }

                if (selectedRoomId) {
                    stampFurnitureOnSelectedRoom(stampType);
                }
            }
        });
    });

    function stampFurnitureOnSelectedRoom(stampType) {
        const room = placedRooms.find(r => r.id === selectedRoomId);
        if (!room) return;

        if (room.furniture.includes(stampType)) {
            canvasStatus.textContent = `이미 이 방에 [${furnitureLabels[stampType]}]이(가) 배치되어 있습니다.`;
            return;
        }

        room.furniture.push(stampType);
        const el = document.getElementById(room.id);
        renderFurniture(el, room);
        
        canvasStatus.textContent = `[${room.name}]에 [${furnitureLabels[stampType]}] 소품을 올렸습니다.`;
        
        activeFurnitureStamp = null;
        furnStampBtns.forEach(b => b.classList.remove('active'));
        
        analyzeLayout();
    }

    function renderFurniture(roomEl, room) {
        const contentDiv = roomEl.querySelector('.room-content');
        if (!contentDiv) return;

        contentDiv.innerHTML = '';
        room.furniture.forEach(item => {
            const badge = document.createElement('span');
            badge.classList.add('placed-furniture');
            badge.innerHTML = `${furnitureLabels[item]} <i class="fa-solid fa-circle-minus furn-delete" style="cursor:pointer; margin-left:4px; opacity: 0.6"></i>`;
            
            badge.querySelector('.furn-delete').addEventListener('click', (e) => {
                e.stopPropagation();
                room.furniture = room.furniture.filter(f => f !== item);
                renderFurniture(roomEl, room);
                analyzeLayout();
            });

            contentDiv.appendChild(badge);
        });
    }

    /* ==========================================================================
       AI ARCHITECT DYNAMIC EXPERT RULES FEEDBACK
       ========================================================================== */
    function analyzeLayout() {
        if (!aiFeedbackBox) return;

        if (placedRooms.length === 0 && wallCells.length === 0) {
            aiFeedbackBox.innerHTML = `방을 드래그하여 그리드에 올려놓거나, 벽체 브러쉬를 켜고 격자 위를 드로잉해 보세요. 동선 흐름, 캣룸의 최적 채광 상태, 음악실 방음 배치 조화 등을 종합 분석하여 전문적인 가이드라인을 제공합니다!`;
            return;
        }

        let feedback = "🛠️ **재후의 2036년 미래 하우스 설계 종합 분석 결과**:<br><br>";
        
        // Custom Walls analytics
        if (wallCells.length > 0) {
            feedback += `🧱 **사용자 지정 벽체 구획 완료**: 격자 위에 총 <strong>${wallCells.length}칸</strong>의 내부 벽체 구조를 직접 설계하여 배치하셨습니다. 정형화된 템플릿에 얽매이지 않고 공간을 스스로 구획함으로써 실용성과 유연성이 한층 강화된 친환경 레이아웃이 연출되고 있습니다.<br><br>`;
        }

        const hasCat = placedRooms.some(r => r.type === 'cat');
        const hasMusic = placedRooms.some(r => r.type === 'music');
        const hasGym = placedRooms.some(r => r.type === 'gym');
        const hasLiving = placedRooms.some(r => r.type === 'living');
        const hasBedroom = placedRooms.some(r => r.type === 'bedroom');
        const hasTerrace = placedRooms.some(r => r.type === 'terrace');

        // Check if there's any custom rooms named uniquely
        const customRoomsList = placedRooms.filter(r => !r.id.startsWith('room-'));
        if (customRoomsList.length > 0) {
            feedback += `✨ **커스텀 특별 공간 기획**: 사용자가 직접 명명한 특별실 [${customRoomsList.map(cr => `'${cr.name}'`).join(', ')}]이(가) 설계에 반영되었습니다. 나만을 위한 독창적인 공간을 주택 구조의 핵심으로 배치하여 삶의 만족도가 대단히 높을 것으로 분석됩니다.<br><br>`;
        }

        // Rule 1: Hobbies and Pet interactions
        if (hasCat && hasMusic) {
            const catRoom = placedRooms.find(r => r.type === 'cat');
            const musicRoom = placedRooms.find(r => r.type === 'music');
            const dist = Math.abs(catRoom.col - musicRoom.col) + Math.abs(catRoom.row - musicRoom.row);
            
            if (dist <= 4) {
                feedback += `⚠️ **방음 경고**: 반려묘 '레오'의 캣룸과 음악 작업실이 근접하게 설계되었습니다. 노래 녹음 세션이나 연주 도중 고양이 소리가 흘러갈 수 있으니, <strong>광운대 건축공학 친환경 이중 차음벽 설계 공법</strong>을 적극 적용해 설계 안전성을 넓혀주십시오! 🐱🎹<br><br>`;
            } else {
                feedback += `✅ **방음 쾌적**: 캣룸과 뮤직 작업실의 거리가 훌륭하게 이격되어 있습니다. 고양이 레오는 안락하게 자고, 재후 님은 방해받지 않고 보컬 라이브 연습을 할 수 있는 최적의 배치입니다.<br><br>`;
            }
        }

        // Rule 2: Fitness and Relax flow
        if (hasGym && hasBedroom) {
            const gymRoom = placedRooms.find(r => r.type === 'gym');
            const bedRoom = placedRooms.find(r => r.type === 'bedroom');
            const dist = Math.abs(gymRoom.col - bedRoom.col) + Math.abs(gymRoom.row - bedRoom.row);

            if (dist <= 3) {
                feedback += `💪 **완벽한 홈트 동선**: 헬스/농구 등을 즐길 수 있는 홈 트레이닝 공간이 침실 바로 옆에 있어 운동 직후 샤워 및 피로 회복을 하기에 동선상 매우 탁월합니다. 매일 규칙적인 습관 형성에 힘을 더하는 활력 배치군요!<br><br>`;
            }
        }

        // Rule 3: Living Room & Personality
        if (hasLiving) {
            const living = placedRooms.find(r => r.type === 'living');
            const hasSofa = living.furniture.includes('sofa');
            feedback += `✨ **친근한 힐링 코어**: 넓은 거실은 외향적이고 활동적인 김재후 님의 성격이 잘 녹아난 핵심 공간입니다. ${hasSofa ? '배치된 대형 가죽 소파는 친구나 대학 선후배들이 언제나 아늑하게 머무를 수 있는 환대의 공간을 뜻합니다.' : '거실에 넓은 휴식 공간을 더해준다면 네트워킹을 즐기기에 한층 더 좋아집니다.'}<br><br>`;
        }

        // Rule 4: Eco-green Terrace
        if (hasTerrace) {
            feedback += `🌿 **자연 친화적 에코 빌드**: 테라스/정원 설계는 자연광을 듬뿍 흡수하는 스마트 조경 기법을 의미합니다. 광운대 건축공학부 출신으로서 시공성뿐만 아니라 에너지 효율과 정신적 풍요로움을 함께 잡은 친환경 랜드마크 주택의 핵심 포인트가 돋보입니다.<br><br>`;
        }

        const allFurniture = placedRooms.reduce((acc, r) => acc.concat(r.furniture), []);
        if (allFurniture.includes('cattower') && !hasCat) {
            feedback += `💡 **팁**: 방에 캣타워 스탬프가 놓였으나 캣룸이 아직 설계되지 않았습니다. 반려묘 레오의 완전한 휴식을 위한 전용 놀이터 방(Cat Room)도 꼭 마련해 주세요!<br><br>`;
        }
        if (allFurniture.includes('basketball') && hasGym) {
            feedback += `🏀 **농구 코트 완성**: 피트니스 짐에 농구 골대 스탬프가 자리해 활력 넘치는 재후 님의 코트 플레이 의지가 불타오릅니다. 3대3 길거리 농구 동호회 동료들을 초대해도 손색없는 멋진 멀티 스포츠 코트가 탄생하겠군요!`;
        }

        aiFeedbackBox.innerHTML = feedback;
    }

    /* ==========================================================================
       SAVE, ZOOM, EXPORT CANVAS AS BLUEPRINT IMAGE (PNG)
       ========================================================================== */
    btnSave.addEventListener('click', () => {
        saveDraft();
        alert('현재 설계 도면(벽체 포함)이 로컬 저장소에 정상적으로 저장되었습니다. 새로고침해도 도면이 유지됩니다!');
    });

    btnClear.addEventListener('click', () => {
        if (confirm('현재 설계 중인 모든 방과 가구, 직접 드로잉한 벽면을 제거하고 도면을 완전히 초기화하시겠습니까?')) {
            placedRooms = [];
            wallCells = [];
            roomsLayer.innerHTML = '';
            selectedRoomId = null;
            redrawWalls();
            localStorage.removeItem('jaehoo_future_house_blueprint');
            localStorage.removeItem('jaehoo_future_house_walls');
            canvasStatus.textContent = '도면이 성공적으로 초기화되었습니다.';
            analyzeLayout();
        }
    });

    // Zoom Controls
    btnZoomIn.addEventListener('click', () => {
        if (zoomLevel < 1.4) {
            zoomLevel += 0.1;
            workspace.style.transform = `scale(${zoomLevel})`;
            workspace.style.transformOrigin = 'top left';
        }
    });

    btnZoomOut.addEventListener('click', () => {
        if (zoomLevel > 0.7) {
            zoomLevel -= 0.1;
            workspace.style.transform = `scale(${zoomLevel})`;
            workspace.style.transformOrigin = 'top left';
        }
    });

    function saveDraft() {
        localStorage.setItem('jaehoo_future_house_blueprint', JSON.stringify(placedRooms));
        localStorage.setItem('jaehoo_future_house_walls', JSON.stringify(wallCells));
    }

    function loadDraft() {
        const savedRooms = localStorage.getItem('jaehoo_future_house_blueprint');
        const savedWalls = localStorage.getItem('jaehoo_future_house_walls');
        
        // 1. Load Walls Registry
        if (savedWalls) {
            try {
                wallCells = JSON.parse(savedWalls);
                redrawWalls();
            } catch (err) {
                console.error("Failed to load wall cells: ", err);
            }
        }

        // 2. Load Rooms Registry
        if (savedRooms) {
            try {
                const parsed = JSON.parse(savedRooms);
                roomsLayer.innerHTML = '';
                placedRooms = [];
                parsed.forEach(room => {
                    createRoom(room.type, room.col, room.row, room.w, room.h, room.furniture, room.id);
                });
                canvasStatus.textContent = '저장된 이전 하우스 도면을 성공적으로 불러왔습니다.';
            } catch (err) {
                console.error("Failed to load blueprint draft: ", err);
            }
        }
    }

    // HIGH FIDELITY PNG BLUEPRINT GENERATION
    btnExport.addEventListener('click', () => {
        if (placedRooms.length === 0 && wallCells.length === 0) {
            alert('배치된 방이 없거나 드로잉된 벽체가 없어 설계도 PNG 이미지를 제작할 수 없습니다. 먼저 설계해 주세요!');
            return;
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const scale = 2;
        const width = GRID_COLS * CELL_SIZE; 
        const height = GRID_ROWS * CELL_SIZE; 
        
        canvas.width = width * scale;
        canvas.height = height * scale;
        ctx.scale(scale, scale);

        // 1. Draw Blueprint Background
        ctx.fillStyle = '#080d1a';
        ctx.fillRect(0, 0, width, height);

        // Grid lines
        ctx.strokeStyle = 'rgba(0, 168, 204, 0.08)';
        ctx.lineWidth = 1;
        
        for (let x = 0; x <= width; x += CELL_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        
        for (let y = 0; y <= height; y += CELL_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // 2. Draw drawn wall cells (Glowing cyan/blue bricks)
        wallCells.forEach(coord => {
            const parts = coord.split('-');
            const c = parseInt(parts[0]);
            const r = parseInt(parts[1]);
            
            const cellX = c * CELL_SIZE;
            const cellY = r * CELL_SIZE;

            ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
            ctx.fillRect(cellX, cellY, CELL_SIZE, CELL_SIZE);

            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(cellX + 1, cellY + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        });

        // 3. Draw placed rooms
        placedRooms.forEach(room => {
            const rx = room.col * CELL_SIZE;
            const ry = room.row * CELL_SIZE;
            const rw = room.w * CELL_SIZE;
            const rh = room.h * CELL_SIZE;

            ctx.fillStyle = getRGBAColor(room.type, 0.25);
            ctx.fillRect(rx, ry, rw, rh);

            ctx.strokeStyle = room.color;
            ctx.lineWidth = 3;
            ctx.strokeRect(rx, ry, rw, rh);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px "Outfit", "Noto Sans KR"';
            ctx.fillText(room.name, rx + 12, ry + 22);

            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '9px "Outfit"';
            ctx.fillText(`${room.w * 3}m × ${room.h * 3}m`, rx + 12, ry + 36);

            if (room.furniture.length > 0) {
                ctx.fillStyle = '#cbd5e1';
                ctx.font = '10px "Noto Sans KR"';
                let startY = ry + 54;
                room.furniture.forEach(f => {
                    ctx.fillText(`• ${furnitureLabels[f]}`, rx + 16, startY);
                    startY += 14;
                });
            }
        });

        // 4. Draw high-end title block banner on bottom right
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(width - 320, height - 90, 310, 80);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1;
        ctx.strokeRect(width - 320, height - 90, 310, 80);

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 10px "Outfit"';
        ctx.fillText('ARCHITECTURAL DRAWING - BLUEPRINT 2036', width - 305, height - 72);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px "Noto Sans KR"';
        ctx.fillText('김재후의 드림 하우스 설계 평면도', width - 305, height - 52);

        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = '9px "Noto Sans KR"';
        ctx.fillText('Kwangwoon Univ. Dept of Architectural Engineering', width - 305, height - 32);

        // Convert to dataURL and download
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'jaehoo_future_dream_house_2036.png';
        link.href = url;
        link.click();
    });

    function getRGBAColor(type, alpha) {
        switch (type) {
            case 'bedroom': return `rgba(59, 130, 246, ${alpha})`;
            case 'living': return `rgba(16, 185, 129, ${alpha})`;
            case 'music': return `rgba(236, 72, 153, ${alpha})`;
            case 'cat': return `rgba(168, 85, 247, ${alpha})`;
            case 'gym': return `rgba(245, 158, 11, ${alpha})`;
            case 'terrace': return `rgba(20, 184, 166, ${alpha})`;
            default: return `rgba(255, 255, 255, ${alpha})`;
        }
    }
}
