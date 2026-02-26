let clicks = 0;
let level = 1;
let clickValue = 1;
let autoClickers = 0;
let multipliers = 0;

let autoclickerCost = 50;
let multiplierCost = 100;

const levelThresholds = [0, 50, 150, 400, 1000, 2500, 6000, 15000, 40000];

// DOM Elements
const panetoneContainer = document.getElementById('panetone-container');
const panetone = document.getElementById('panetone-image');
const clickDisplay = document.getElementById('click-count');
const levelDisplay = document.getElementById('level-display');
const cpsDisplay = document.getElementById('cps-display');
const progressBar = document.getElementById('level-progress');
const floatingContainer = document.getElementById('click-floating-container');

const skins = {
    default: "Assets/panetone_default.png",
    santa: "Assets/panetone_santa.png",
    chocolate: "Assets/panetone_chocolate.png",
    golden: "Assets/panetone_golden.png"
};

let currentSkin = 'default';

panetone.addEventListener('click', (e) => {
    handleManualClick(e);
});

function handleManualClick(e) {
    const totalAdd = Math.floor(clickValue * (1 + multipliers * 0.5));
    clicks += totalAdd;

    // Animation
    panetoneContainer.classList.remove('clicking');
    void panetoneContainer.offsetWidth; // Trigger reflow
    panetoneContainer.classList.add('clicking');

    updateUI();
    createFloatingText(e.clientX, e.clientY, `+${totalAdd}`);
    checkLevelUp();
}

function updateUI() {
    clickDisplay.textContent = Math.floor(clicks);
    levelDisplay.textContent = level;
    cpsDisplay.textContent = (autoClickers * 1).toFixed(1);

    // Update Shop Costs
    document.getElementById('autoclicker-cost').textContent = Math.floor(autoclickerCost);
    document.getElementById('multiplier-cost').textContent = Math.floor(multiplierCost);

    // Update Counts
    document.getElementById('autoclicker-count').textContent = autoClickers;
    document.getElementById('multiplier-count').textContent = multipliers;

    // Progress Bar
    const currentThreshold = levelThresholds[level - 1];
    const nextThreshold = levelThresholds[level] || (levelThresholds[level - 1] * 2);
    const progress = ((clicks - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;

    // Unlock special items
    if (level >= 5) {
        document.getElementById('item-special').classList.remove('locked');
        const specialBtn = document.querySelector('#item-special .buy-btn');
        specialBtn.disabled = false;
        specialBtn.textContent = 'Comprar';
    }

    // Unlock Skins
    if (level >= 3) document.getElementById('skin-santa').classList.remove('locked');
    if (level >= 7) document.getElementById('skin-chocolate').classList.remove('locked');
    if (level >= 10) document.getElementById('skin-golden').classList.remove('locked');
}

function checkLevelUp() {
    const nextThreshold = levelThresholds[level];
    if (nextThreshold && clicks >= nextThreshold) {
        level++;
        showLevelUpEffect();
        updateUI();
    }
}

function createFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.className = 'float-text';
    el.textContent = text;
    el.style.left = `${x - 20}px`;
    el.style.top = `${y - 20}px`;
    document.body.appendChild(el);

    setTimeout(() => {
        el.remove();
    }, 800);
}

function buyAutoClicker() {
    if (clicks >= autoclickerCost) {
        clicks -= autoclickerCost;
        autoClickers++;
        autoclickerCost *= 1.2;
        updateUI();
    }
}

function buyMultiplier() {
    if (clicks >= multiplierCost) {
        clicks -= multiplierCost;
        multipliers++;
        multiplierCost *= 1.5;
        updateUI();
    }
}

function showLevelUpEffect() {
    // Basic effect
    const h1 = document.querySelector('h1');
    h1.style.transform = 'scale(1.2)';
    setTimeout(() => h1.style.transform = 'scale(1)', 300);

    // Potential for party effects here
}

// Auto-clicker loop
setInterval(() => {
    if (autoClickers > 0) {
        clicks += autoClickers * 0.1; // 1 click per second per autoclicker, interval is 100ms
        updateUI();
        checkLevelUp();
    }
}, 100);

updateUI();

function switchTab(tabId) {
    document.querySelectorAll('.shop-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

    document.getElementById(`${tabId}-tab`).classList.add('active');
    document.querySelector(`.tab-btn[onclick*="${tabId}"]`).classList.add('active');
}

function selectSkin(skinId) {
    const unlockLevels = { default: 1, santa: 3, chocolate: 7, golden: 10 };
    if (level < unlockLevels[skinId]) return;

    currentSkin = skinId;
    panetone.src = skins[skinId];

    document.querySelectorAll('.skin-card').forEach(el => el.classList.remove('active'));
    // Find the skin card and activate it
    const cards = document.querySelectorAll('.skin-card');
    cards.forEach(card => {
        if (card.getAttribute('onclick').includes(skinId)) {
            card.classList.add('active');
        }
    });
}
