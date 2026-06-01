/* ==========================================================================
   MAIN APPLICATION LOGIC (WITH UPGRADED HOBBIES & COIN KARAOKE)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. SPA Section Navigation
    setupNavigation();

    // 2. Future Clock Widget
    setupFutureClock();

    // 3. Investment Chart Dot Pulse
    setupChartDotPulse();

    // 4. Cat (Leo) Interactive Pet & Treat Feed
    setupCatInteractions();

    // 5. Ambient Lofi Web Audio API Music Player
    setupLofiSynthesizer();

    // 6. Upgraded Hobbies Tabs
    setupHobbiesTabs();

    // 7. Upgraded Fitness & Diet Planner Selector
    setupFitnessPlanner();

    // 8. Chiptune Karaoke Melody Player (Web Audio API MIDI Chimes)
    setupKaraokeChimes();
});

/* ==========================================================================
   1. SPA SECTION ROUTING
   ========================================================================== */
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section-container');
    const menuToggle = document.getElementById('menu-toggle');
    const navContainer = document.querySelector('.nav-links');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');

            // Toggle Nav active state
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');

            // Hide/Show sections with smooth animation
            sections.forEach(section => {
                if (section.id === targetId) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });

            // Close mobile menu if active
            if (navContainer.classList.contains('mobile-active')) {
                navContainer.classList.remove('mobile-active');
            }
        });
    });

    // Mobile Hamburger Menu
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navContainer.classList.toggle('mobile-active');
        });
    }
}

/* ==========================================================================
   2. FUTURE CLOCK WIDGET (Updating in Real-Time + 10 Years)
   ========================================================================== */
function setupFutureClock() {
    const clockEl = document.getElementById('current-future-time');
    
    function updateClock() {
        const now = new Date();
        const futureYear = now.getFullYear() + 10;
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const date = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        if (clockEl) {
            clockEl.textContent = `${futureYear}.${month}.${date} ${hours}:${minutes}:${seconds}`;
        }
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

/* ==========================================================================
   3. PORTFOLIO CHART INTERACTIVE EFFECT
   ========================================================================== */
function setupChartDotPulse() {
    const svgChart = document.getElementById('investment-chart');
    const pulseDot = document.getElementById('chart-dot-pulse');
    const mainDot = document.getElementById('chart-dot');
    
    if (svgChart && pulseDot && mainDot) {
        svgChart.addEventListener('mousemove', (e) => {
            const rect = svgChart.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const relativeX = (x / rect.width) * 400;
            const simulatedY = 135 - Math.pow(relativeX / 400, 2) * 120;
            
            if (relativeX >= 10 && relativeX <= 390) {
                mainDot.setAttribute('cx', relativeX);
                mainDot.setAttribute('cy', simulatedY);
                pulseDot.setAttribute('cx', relativeX);
                pulseDot.setAttribute('cy', simulatedY);
            }
        });
        
        svgChart.addEventListener('mouseleave', () => {
            mainDot.setAttribute('cx', 390);
            mainDot.setAttribute('cy', 15);
            pulseDot.setAttribute('cx', 390);
            pulseDot.setAttribute('cy', 15);
        });
    }
}

/* ==========================================================================
   4. CAT (LEO) INTERACTIVE PET & TREAT FEED
   ========================================================================== */
function setupCatInteractions() {
    const btnFeed = document.getElementById('btn-feed-cat');
    const btnPet = document.getElementById('btn-pet-cat');
    const catBody = document.querySelector('.cat-body');
    const toastEl = document.getElementById('cat-action-toast');
    
    const bondingFill = document.getElementById('cat-bonding-fill');
    const bondingVal = document.getElementById('cat-bonding-val');
    const fullnessFill = document.getElementById('cat-fullness-fill');
    const fullnessVal = document.getElementById('cat-fullness-val');
    
    let stats = {
        bonding: 85,
        hunger: 70
    };
    
    const meowResponses = [
        "냐아옹~ 😸 (고마워요 집사님!)",
        "골골골... 🐈 (레오가 목덜미를 비벼댑니다)",
        "하품을 길게 하며 기분 좋은 눈키스를 보냅니다. 👁️👁️",
        "가르릉거리며 손가락을 핥아 줍니다.",
        "기분이 최고조에 달해 꼬리를 바짝 세웁니다! 🐾"
    ];

    const feedResponses = [
        "쩝쩝... 맛있게 츄르를 받아먹습니다. 🍗",
        "순식간에 해치우고 더 달라는 듯 쳐다봅니다. 😻",
        "눈을 감고 츄르의 맛을 음미하고 있습니다.",
        "레오가 만족스러운지 그루밍을 시작합니다."
    ];

    if (btnFeed && btnPet && catBody && toastEl) {
        btnFeed.addEventListener('click', () => {
            stats.hunger = Math.min(stats.hunger + 10, 100);
            stats.bonding = Math.min(stats.bonding + 2, 100);
            
            updateCatMeters();
            triggerCatAnimation('happy');
            
            const res = feedResponses[Math.floor(Math.random() * feedResponses.length)];
            toastEl.textContent = res;
            toastEl.style.color = '#eab308';
        });

        btnPet.addEventListener('click', () => {
            stats.bonding = Math.min(stats.bonding + 8, 100);
            
            updateCatMeters();
            triggerCatAnimation('happy');
            
            const res = meowResponses[Math.floor(Math.random() * meowResponses.length)];
            toastEl.textContent = res;
            toastEl.style.color = '#ec4899';
        });
    }

    function updateCatMeters() {
        if (bondingFill && bondingVal) {
            bondingFill.style.width = `${stats.bonding}%`;
            bondingVal.textContent = `${stats.bonding}%`;
        }
        if (fullnessFill && fullnessVal) {
            fullnessFill.style.width = `${stats.hunger}%`;
            fullnessVal.textContent = `${stats.hunger}%`;
        }
    }

    function triggerCatAnimation(className) {
        catBody.classList.remove('happy');
        void catBody.offsetWidth;
        catBody.classList.add(className);
        
        setTimeout(() => {
            catBody.classList.remove(className);
        }, 3000);
    }
}

/* ==========================================================================
   5. AMBIENT LOFI MUSIC PLAYER (Web Audio API)
   ========================================================================== */
// Global controllers for safe inter-play clashing
let stopAmbientSynthesizerGlobal = null;

function setupLofiSynthesizer() {
    const playBtn = document.getElementById('btn-play-music');
    const playIcon = document.getElementById('play-icon');
    const statusText = document.getElementById('music-status-text');
    const vinyl = document.getElementById('music-vinyl');
    const progressFill = document.getElementById('music-progress');
    
    let audioCtx = null;
    let isPlaying = false;
    let synthTimer = null;
    let currentBeatStep = 0;
    let trackProgress = 0;
    let progressTimer = null;

    const chords = [
        [146.83, 220.00, 277.18, 369.99], // Dmaj7
        [138.59, 207.65, 261.63, 329.63], // C#min7
        [123.47, 185.00, 246.94, 293.66], // Bmin7
        [110.00, 165.00, 220.00, 277.18]  // Amaj7
    ];

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            // Stop karaoke melody if active
            if (stopActiveKaraokeMelody) {
                stopActiveKaraokeMelody();
            }

            if (!isPlaying) {
                startSynth();
            } else {
                stopSynth();
            }
        });
    }

    function startSynth() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        isPlaying = true;
        playIcon.classList.remove('fa-play');
        playIcon.classList.add('fa-pause');
        vinyl.classList.add('spinning');
        statusText.textContent = "Playing Cozy Ambient Synth...";
        statusText.style.color = '#ec4899';
        
        currentBeatStep = 0;
        playLofiBeat();
        synthTimer = setInterval(playLofiBeat, 2000);
        
        trackProgress = 0;
        progressTimer = setInterval(() => {
            trackProgress += 0.5;
            if (trackProgress > 100) trackProgress = 0;
            progressFill.style.width = `${trackProgress}%`;
        }, 100);
    }

    function stopSynth() {
        isPlaying = false;
        if (playIcon) {
            playIcon.classList.remove('fa-pause');
            playIcon.classList.add('fa-play');
        }
        if (vinyl) {
            vinyl.classList.remove('spinning');
        }
        if (statusText) {
            statusText.textContent = "Music Paused";
            statusText.style.color = 'var(--text-dim)';
        }
        
        clearInterval(synthTimer);
        clearInterval(progressTimer);
    }

    // Expose stop function globally
    stopAmbientSynthesizerGlobal = stopSynth;

    function playLofiBeat() {
        if (!audioCtx || audioCtx.state === 'suspended') return;
        
        const now = audioCtx.currentTime;
        const chordIndex = currentBeatStep % chords.length;
        const activeChord = chords[chordIndex];
        
        // 1. Play Soft Pad Chord
        activeChord.forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, now);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.08 - (idx * 0.01), now + 0.3);
            gainNode.gain.setValueAtTime(0.08 - (idx * 0.01), now + 1.2);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start(now);
            osc.stop(now + 2.0);
        });

        // 2. Play cozy chime arpeggio
        setTimeout(() => {
            if (!isPlaying) return;
            const chimerTime = audioCtx.currentTime;
            const highFreq = activeChord[2] * 2.0; 
            
            const oscChime = audioCtx.createOscillator();
            const gainChime = audioCtx.createGain();
            
            oscChime.type = 'sine';
            oscChime.frequency.setValueAtTime(highFreq, chimerTime);
            
            gainChime.gain.setValueAtTime(0, chimerTime);
            gainChime.gain.linearRampToValueAtTime(0.04, chimerTime + 0.05);
            gainChime.gain.exponentialRampToValueAtTime(0.0001, chimerTime + 0.9);
            
            oscChime.connect(gainChime);
            gainChime.connect(audioCtx.destination);
            oscChime.start(chimerTime);
            oscChime.stop(chimerTime + 1.0);
        }, 500);

        // 3. Play simulated Vinyl crackle
        const crackleOsc = audioCtx.createOscillator();
        const crackleGain = audioCtx.createGain();
        crackleOsc.type = 'sawtooth';
        crackleOsc.frequency.setValueAtTime(12000, now);
        
        crackleGain.gain.setValueAtTime(0, now);
        crackleGain.gain.linearRampToValueAtTime(0.005, now + 0.1);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        
        crackleOsc.connect(crackleGain);
        crackleGain.connect(audioCtx.destination);
        crackleOsc.start(now);
        crackleOsc.stop(now + 0.5);

        currentBeatStep++;
    }
}

/* ==========================================================================
   6. INTERACTIVE HOBBIES CARD TABS SWITCHER
   ========================================================================== */
function setupHobbiesTabs() {
    const tabBtns = document.querySelectorAll('.hobby-tab-btn');
    const tabContents = document.querySelectorAll('.hobby-tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Toggle Active styling
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Hide/Show contents
            tabContents.forEach(content => {
                if (content.id === targetTab) {
                    content.classList.remove('hidden');
                } else {
                    content.classList.add('hidden');
                }
            });
        });
    });
}

/* ==========================================================================
   7. FITNESS PROGRAM ROUTINE & HIGH-PROTEIN DIET SELECTOR
   ========================================================================== */
function setupFitnessPlanner() {
    const selector = document.getElementById('fitness-goal-select');
    const routineList = document.getElementById('routine-exercise-list');
    const mealsList = document.getElementById('diet-meals-list');
    
    // Macro UI elements
    const carbFill = document.getElementById('macro-carb-fill');
    const carbVal = document.getElementById('macro-carb-val');
    const protFill = document.getElementById('macro-prot-fill');
    const protVal = document.getElementById('macro-prot-val');
    const fatFill = document.getElementById('macro-fat-fill');
    const fatVal = document.getElementById('macro-fat-val');
    const caloriesVal = document.getElementById('calories-val');

    // Database of programs based on goal
    const programDatabase = {
        hypertrophy: {
            calories: '2800 kcal',
            macros: { carbs: { w: '55%', g: '320g' }, protein: { w: '85%', g: '160g' }, fat: { w: '50%', g: '65g' } },
            workouts: [
                { name: '🔥 Day 1: 가슴 & 삼두 (Chest/Triceps)', meta: '벤치프레스 4세트 x 10회 | 삼두 딥스 3세트', tip: '덤벨 인클라인 프레스로 윗가슴 볼륨감을 타격합니다.' },
                { name: '🔥 Day 2: 등 & 이두 (Back/Biceps)', meta: '풀업 4세트 x Max | 랫풀다운 4세트 | 바벨 컬', tip: '등 넓이와 이두 근비대를 위해 등근육의 완전 수축을 유도합니다.' },
                { name: '🔥 Day 3: 하체 & 어깨 (Legs/Shoulders)', meta: '백스쿼트 4세트 x 8회 | 밀리터리 프레스 4세트', tip: '대퇴사두근과 삼각근 측면의 둥근 부피감을 키웁니다.' }
            ],
            meals: [
                { title: '🥣 아침 식사 (08:00)', meta: '오트밀 80g + 계란후라이 3개 + 사과 1개', tip: '복합 탄수화물과 순수 지방/단백질 공급으로 활기찬 하루 시작' },
                { title: '🍗 점심 식사 (12:30)', meta: '닭가슴살 150g + 현미밥 200g + 브로콜리 + 아몬드 10알', tip: '재후 소장 시그니처 린 매스업(Lean Mass) 고효율 프로틴 팩' },
                { title: '🥩 저녁 식사 (19:30)', meta: '소고기 우둔살 150g + 구운 고구마 200g + 파프리카 샐러드', tip: '고강도 웨이트 트레이닝 후 손실된 글리코겐 및 단백질 전폭 합성' }
            ]
        },
        strength: {
            calories: '3300 kcal',
            macros: { carbs: { w: '70%', g: '410g' }, protein: { w: '95%', g: '185g' }, fat: { w: '65%', g: '80g' } },
            workouts: [
                { name: '🏋️ Day 1: 스쿼트 집중 (Squat Strength Focus)', meta: '백스쿼트 5세트 x 5회 (RPE 8.5) | 레그컬 4세트', tip: '3대 중량 한계 돌파를 위해 주 1회 풀 스쿼트를 집중 수행합니다.' },
                { name: '🏋️ Day 2: 벤치프레스 집중 (Bench Press Focus)', meta: '플랫 벤치프레스 5세트 x 5회 | 오버헤드 프레스 4세트 x 5회', tip: '상체 스트렝스 발달의 지표인 벤치프레스 120kg 이상을 안정적으로 밀어냅니다.' },
                { name: '🏋️ Day 3: 데드리프트 집중 (Deadlift Focus)', meta: '컨벤셔널 데드리프트 5세트 x 3회 | 바벨 로우 4세트 x 6회', tip: '척추기립근과 후면 사슬 전체의 폭발적인 근력 팽창을 설계합니다.' }
            ],
            meals: [
                { title: '🍌 아침 식사 (08:00)', meta: '바나나 2개 + 땅콩버터 토스트 2장 + 프로틴 1스쿱', tip: '신속한 에너지 보충과 즉각적인 근육 아미노산 공급' },
                { title: '🥩 점심 식사 (13:00)', meta: '소 부채살 200g + 흰쌀밥 250g + 마늘종 볶음', tip: '크레아틴 풍부한 붉은 고기로 원초적인 스트렝스 중량 훈련 대비' },
                { title: '🐟 저녁 식사 (20:00)', meta: '구운 연어 스테이크 200g + 아보카도 1/2개 + 쌀밥 200g', tip: '관절 염증 방지 및 불포화지방 오메가3 공급을 위한 파워 푸드 트레이' }
            ]
        },
        definition: {
            calories: '1950 kcal',
            macros: { carbs: { w: '35%', g: '175g' }, protein: { w: '75%', g: '145g' }, fat: { w: '30%', g: '40g' } },
            workouts: [
                { name: '🏃 Day 1: 고강도 인터벌 서킷 (HIIT Circuit)', meta: '버피테스트 4세트 x 20회 | 맨몸 스쿼트 100개 | 암워킹', tip: '심박수를 최대치로 유지하여 훈련 후에도 체지방이 타게 만듭니다.' },
                { name: '🏃 Day 2: 코어 & 풀업 컷팅 (Core/Pull-up Cut)', meta: '행잉 레그 레이즈 5세트 | 풀업 5세트 | 플랭크 3분', tip: '복직근 세부 갈래와 선명한 등 프레임을 깎아내는 볼륨 트레이닝.' },
                { name: '🏃 Day 3: 전신 인터벌 러닝 (Outdoor Sprint)', meta: '인터벌 질주 10회 | 농구 하프코트 자유투 연습', tip: '10km 러닝 및 가벼운 농구 게임을 통한 활동적인 카디오 에너지 발산.' }
            ],
            meals: [
                { title: '🍳 아침 식사 (08:30)', meta: '흰 계란찜 4개 분량 + 단호박 슬라이스 100g + 자몽 1/2개', tip: '최소 칼로리로 최적 포만감 유지 및 비타민 보충' },
                { title: '🥗 점심 식사 (12:30)', meta: '닭가슴살 120g + 고구마 100g + 양상추 가득 믹스 샐러드', tip: '순수 살코기 단백질과 식이섬유 중심의 클린 식사' },
                { title: '🐟 저녁 식사 (19:30)', meta: '흰살 생선 150g 또는 연어 120g + 방울토마토 10알', tip: '수면 중 지방 축적 최소화를 위한 고단백 초저칼로리 컷팅 식단' }
            ]
        }
    };

    if (selector) {
        selector.addEventListener('change', () => {
            updatePlannerDashboard(selector.value);
        });

        // First initial seed
        updatePlannerDashboard('hypertrophy');
    }

    function updatePlannerDashboard(goal) {
        const data = programDatabase[goal];
        if (!data) return;

        // 1. Update Calories & Macros UI
        if (caloriesVal) caloriesVal.textContent = data.calories;
        if (carbFill && carbVal) {
            carbFill.style.width = data.macros.carbs.w;
            carbVal.textContent = data.macros.carbs.g;
        }
        if (protFill && protVal) {
            protFill.style.width = data.macros.protein.w;
            protVal.textContent = data.macros.protein.g;
        }
        if (fatFill && fatVal) {
            fatFill.style.width = data.macros.fat.w;
            fatVal.textContent = data.macros.fat.g;
        }

        // 2. Render Workouts List
        if (routineList) {
            routineList.innerHTML = '';
            data.workouts.forEach(w => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <div class="exercise-header">
                        <span class="exercise-title">${w.name}</span>
                        <span class="exercise-meta">${w.meta}</span>
                    </div>
                    <span class="exercise-tip"><i class="fa-solid fa-lightbulb"></i> ${w.tip}</span>
                `;
                routineList.appendChild(li);
            });
        }

        // 3. Render Meals List
        if (mealsList) {
            mealsList.innerHTML = '';
            data.meals.forEach(m => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <div class="meal-header">
                        <span class="meal-title">${m.title}</span>
                        <span class="meal-meta">${m.meta}</span>
                    </div>
                    <span class="meal-tip"><i class="fa-solid fa-seedling"></i> ${m.tip}</span>
                `;
                mealsList.appendChild(li);
            });
        }
    }
}

/* ==========================================================================
   8. CHIPTUNE KARAOKE MELODY PLAYER (Web Audio API Synthesized Hooks)
   ========================================================================== */
let stopActiveKaraokeMelody = null; // Global reference to cancel active karaoke chime

function setupKaraokeChimes() {
    const playBtns = document.querySelectorAll('.btn-karaoke-play');
    const toastEl = document.getElementById('karaoke-melody-status');

    let audioCtx = null;
    let melodyTimer = null;
    let synthNodes = []; // Track active oscillators to kill on cancel

    // Melody data sets (note array: [freq in Hz, duration in ms])
    const songMelodies = {
        emergency: [
            // "이 바보야 진짜 아니야" (응급실 izi)
            [440.00, 300], [440.00, 300], [493.88, 300], [523.25, 400], [493.88, 300], [440.00, 300], [392.00, 300], [440.00, 300], 
            [493.88, 400], [440.00, 300], [392.00, 300], [349.23, 300], [392.00, 600]
        ],
        soju: [
            // "여보세요 나야 거기 잘 지내니" (소주 한 잔 임창정)
            [261.63, 400], [293.66, 400], [329.63, 400], [349.23, 400], [392.00, 400], [349.23, 400], [329.63, 400], [261.63, 400],
            [293.66, 600], [329.63, 400], [349.23, 400], [392.00, 800]
        ],
        endsong: [
            // "나를 사랑했던 사람아" (끝사랑 김범수)
            [293.66, 300], [329.63, 300], [349.23, 300], [392.00, 500], [349.23, 300], [329.63, 300], [293.66, 300], [329.63, 300],
            [349.23, 500], [293.66, 300], [261.63, 300], [220.00, 300], [261.63, 800]
        ],
        glad: [
            // "내가 너를 사랑하길 잘했어" (사랑하길 잘했어 신용재)
            [329.63, 250], [349.23, 250], [392.00, 250], [440.00, 250], [493.88, 250], [523.25, 250], [587.33, 250], [659.25, 400],
            [587.33, 250], [523.25, 250], [493.88, 250], [440.00, 800]
        ]
    };

    const songTitles = {
        emergency: "응급실 - izi (20361)",
        soju: "소주 한 잔 - 임창정 (20362)",
        endsong: "끝사랑 - 김범수 (20363)",
        glad: "사랑하길 잘했어 - 신용재 (20364)"
    };

    const songLyrics = {
        emergency: "이 바보야 진짜 아니야~ 아직도 나를 그렇게 몰라~ 😭🎤",
        soju: "여보세요 나야~ 거기 잘 지내니~ 여보세요 왜 말 안 하니~ 🍶🎤",
        endsong: "그대 오직 그대만이~ 내 첫사랑이자 내 끝사랑이니까~ ❤️🎤",
        glad: "내가 너를 사랑하길 잘했어~ 네가 내 곁에 있어서 좋았어~ 🌟🎤"
    };

    playBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const songItem = btn.closest('.karaoke-song-item');
            const songKey = songItem.getAttribute('data-song');

            // 1. If currently playing, stop it
            if (btn.classList.contains('playing')) {
                stopChimeMelody();
                return;
            }

            // 2. Clear other buttons active state
            stopChimeMelody();

            // 3. Stop ambient cover track LP music to prevent sound crash
            if (stopAmbientSynthesizerGlobal) {
                stopAmbientSynthesizerGlobal();
            }

            // 4. Initialize Web Audio Context
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            // 5. Start playing retro MIDI chime arpeggios
            btn.classList.add('playing');
            btn.querySelector('i').classList.remove('fa-play');
            btn.querySelector('i').classList.add('fa-stop');
            
            if (toastEl) {
                toastEl.innerHTML = `<i class="fa-solid fa-music text-pink"></i> <strong>${songTitles[songKey]}</strong> 재생 중...<br><span style="color:#fbcfe8">${songLyrics[songKey]}</span>`;
                toastEl.style.color = 'var(--accent-pink)';
            }

            playMelodyQueue(songMelodies[songKey], btn);
        });
    });

    function playMelodyQueue(melody, activeBtn) {
        let currentStep = 0;
        synthNodes = [];

        function playNextNote() {
            if (currentStep >= melody.length || !audioCtx) {
                // Done playing
                stopChimeMelody();
                return;
            }

            const [freq, duration] = melody[currentStep];
            const now = audioCtx.currentTime;

            // Chiptune Square / Triangle synth
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.03); // Quick attack
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration / 1000.0) - 0.05); // Quick decay

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + (duration / 1000.0));

            synthNodes.push(osc);

            currentStep++;
            melodyTimer = setTimeout(playNextNote, duration);
        }

        playNextNote();
    }

    function stopChimeMelody() {
        clearTimeout(melodyTimer);
        
        // Kill any playing oscillators
        synthNodes.forEach(node => {
            try {
                node.stop();
            } catch (err) {}
        });
        synthNodes = [];

        // Reset button states
        playBtns.forEach(btn => {
            btn.classList.remove('playing');
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-stop');
                icon.classList.add('fa-play');
            }
        });

        if (toastEl) {
            toastEl.innerHTML = `<i class="fa-solid fa-circle-question"></i> 곡 번호의 재생 버튼을 누르면 15초 하이라이트 멜로디가 출력됩니다.`;
            toastEl.style.color = 'var(--text-dim)';
        }
    }

    // Expose stop function
    stopActiveKaraokeMelody = stopChimeMelody;
}
