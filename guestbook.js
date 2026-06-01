/* ==========================================================================
   FUTURE GUESTBOOK MODULE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    setupGuestbook();
});

function setupGuestbook() {
    const form = document.getElementById('form-guestbook');
    const nameInput = document.getElementById('guest-name');
    const relationSelect = document.getElementById('guest-relationship');
    const msgInput = document.getElementById('guest-msg');
    const feedContainer = document.getElementById('guestbook-feed');
    const countBadge = document.getElementById('guestbook-count');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let guestbookEntries = [];
    let currentFilter = 'all';

    // Premium Sticker Icons
    const stickerIcons = {
        celebrate: '🎉',
        cheer: '🔥',
        cat: '🐈',
        house: '🏢'
    };

    // Pre-populated Virtual Future Demo Messages (Setting the scene in 2036!)
    const demoEntries = [
        {
            id: 'demo-1',
            name: '이한결',
            relationship: 'univ',
            sticker: 'celebrate',
            message: '야 김재후! 너 이번에 강남 친환경 랜드마크 설계 공모전 대상 먹은 거 진짜 축하한다! 학부 시절에 광운대 화도관에서 밤새 같이 도면 그리고 농구 코트에서 슛 연습하던 게 엊그제 같은데 벌써 네 사무실까지 차려 성공하다니 정말 존경스럽다.',
            time: '2036.05.28'
        },
        {
            id: 'demo-2',
            name: '한민지',
            relationship: 'partner',
            sticker: 'house',
            message: '재후 소장님, 이번에 새로 발족한 친환경 오피스 리츠(REITs) 스마트 펀딩 성공을 진심으로 축하드립니다! 투자 전문가로서의 선구안과 건축 공학도로서의 기술 지식이 시너지를 내어 대성공을 이뤄냈네요. 다음 합작 프로젝트도 믿고 가겠습니다.',
            time: '2036.05.25'
        },
        {
            id: 'demo-3',
            name: '김동현',
            relationship: 'friend',
            sticker: 'cat',
            message: '대단하다 재후야 ㅋㅋㅋ 19살 고딩 때 맨날 벤치프레스 120 찍을 거다, 고양이 냥이 집사 될 거다 입에 달고 살더니 29살에 진짜 고양이 레오 집사로 살고 몸짱에 빌딩까지 설계하네! 이번 주말 동창회 때 꼭 나와라. 농구 매치 한 판 뜨자!',
            time: '2036.05.18'
        },
        {
            id: 'demo-4',
            name: '박선우 교수',
            relationship: 'univ',
            sticker: 'cheer',
            message: '건축공학과의 자랑스러운 제자 김재후 군, 학부생 시절 공간 설계 세미나에서 보여줬던 남다른 몰입과 끈기가 떠오르는구만. 친환경 공학을 주도하며 세상을 이롭게 하는 멋진 집을 지어나가는 자네의 행보를 늘 자랑스럽게 생각하고 응원하네.',
            time: '2036.05.12'
        }
    ];

    // Initialize Guestbook
    function init() {
        // Load from LocalStorage
        const saved = localStorage.getItem('jaehoo_future_guestbook');
        if (saved) {
            try {
                guestbookEntries = JSON.parse(saved);
            } catch (err) {
                console.error("Failed to parse guestbook: ", err);
                guestbookEntries = [];
            }
        }
        
        // If empty, seed with demo entries
        if (guestbookEntries.length === 0) {
            guestbookEntries = [...demoEntries];
            saveEntries();
        }

        renderEntries();
        setupFilters();
    }

    init();

    /* ==========================================================================
       FORM SUBMISSION LOGIC
       ========================================================================== */
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = nameInput.value.trim();
            const relationship = relationSelect.value;
            const sticker = document.querySelector('input[name="sticker"]:checked').value;
            const message = msgInput.value.trim();

            if (!name || !message) return;

            // Generate clean futuristic time in 2036
            const now = new Date();
            const futureYear = now.getFullYear() + 10;
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const date = String(now.getDate()).padStart(2, '0');
            const formattedTime = `${futureYear}.${month}.${date}`;

            const newEntry = {
                id: `entry-${Date.now()}`,
                name: name,
                relationship: relationship,
                sticker: sticker,
                message: message,
                time: formattedTime
            };

            // Prepend new entry to start of list
            guestbookEntries.unshift(newEntry);
            saveEntries();
            renderEntries();

            // Reset Form fields
            nameInput.value = '';
            msgInput.value = '';
            
            // Highlight Guestbook Feed header
            const feedTitle = document.querySelector('.list-header-bar h3');
            if (feedTitle) {
                feedTitle.style.animation = 'none';
                void feedTitle.offsetWidth; // trigger reflow
                feedTitle.style.color = '#10b981';
                setTimeout(() => feedTitle.style.color = '#fff', 1500);
            }
        });
    }

    /* ==========================================================================
       RENDERING & FILTERING
       ========================================================================== */
    function renderEntries() {
        if (!feedContainer) return;
        feedContainer.innerHTML = '';

        const filtered = guestbookEntries.filter(entry => {
            if (currentFilter === 'all') return true;
            return entry.relationship === currentFilter;
        });

        // Update total counter badge
        if (countBadge) {
            countBadge.textContent = filtered.length;
        }

        if (filtered.length === 0) {
            feedContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-dim);">
                    <i class="fa-solid fa-folder-open" style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.5"></i>
                    <p>작성된 해당 카테고리의 방명록 메시지가 아직 없습니다.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(entry => {
            const entryEl = document.createElement('div');
            entryEl.classList.add('guestbook-entry');
            
            const relationshipLabel = getRelationshipLabel(entry.relationship);
            const badgeClass = `badge-${entry.relationship}`;
            const stickerClass = `sticker-${entry.sticker}`;
            const emoji = stickerIcons[entry.sticker] || '✏️';

            // Check if it's a user entry (not a demo) to allow removal
            const deleteBtn = entry.id.startsWith('entry-') 
                ? `<button class="room-act-btn btn-delete-msg" data-id="${entry.id}" style="background:none; color:var(--text-dim); margin-left:auto;"><i class="fa-solid fa-trash-can"></i></button>`
                : '';

            entryEl.innerHTML = `
                <div class="glass-card entry-card">
                    <div class="entry-header">
                        <div class="entry-meta-info">
                            <span class="entry-name">${escapeHTML(entry.name)}</span>
                            <span class="entry-badge ${badgeClass}">${relationshipLabel}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px; margin-left:auto;">
                            <span class="entry-time">${entry.time}</span>
                            ${deleteBtn}
                        </div>
                    </div>
                    <div class="entry-body">
                        <div class="entry-sticker ${stickerClass}">${emoji}</div>
                        <p class="entry-message">${escapeHTML(entry.message)}</p>
                    </div>
                </div>
            `;

            // If user entry, attach delete handler
            const delBtnEl = entryEl.querySelector('.btn-delete-msg');
            if (delBtnEl) {
                delBtnEl.addEventListener('click', (e) => {
                    const idToDelete = delBtnEl.getAttribute('data-id');
                    deleteMsg(idToDelete);
                });
            }

            feedContainer.appendChild(entryEl);
        });
    }

    function setupFilters() {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                currentFilter = btn.getAttribute('data-filter');
                renderEntries();
            });
        });
    }

    function deleteMsg(id) {
        if (confirm('이 방명록 메시지를 영구 삭제하시겠습니까?')) {
            guestbookEntries = guestbookEntries.filter(entry => entry.id !== id);
            saveEntries();
            renderEntries();
        }
    }

    function saveEntries() {
        localStorage.setItem('jaehoo_future_guestbook', JSON.stringify(guestbookEntries));
    }

    function getRelationshipLabel(rel) {
        switch (rel) {
            case 'friend': return '고교 동창';
            case 'univ': return '광운대';
            case 'partner': return '파트너';
            case 'fan': return '응원단';
            default: return '지인';
        }
    }

    // Helper to escape HTML and prevent XSS injections
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
}
