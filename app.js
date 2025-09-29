// =========================
// GLOBAL VARIABLES
// =========================
let foods = [];
let exploredFoods = new Set();
// Highest-calorie game state
let currentRoundFoods = [];
let correctFoodId = null;
// 2000-calorie game state
let targetCalories = 1000;
let remainingClicks = 5;
let accumulatedCalories = 0;
let activeCategory = 'all';
let is2000ModeActive = false;
let pickedFoodIds2000 = new Set();
let isHighestModeActive = false;

// =========================
// UTILITY FUNCTIONS
// =========================
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showFieldError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}-error`);
    const inputElement = document.getElementById(fieldName);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    if (inputElement) inputElement.classList.add('error');
}

function clearFieldError(fieldName) {
    const errorElement = document.getElementById(`${fieldName}-error`);
    const inputElement = document.getElementById(fieldName);
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    if (inputElement) inputElement.classList.remove('error');
}

function clearFormErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-group input').forEach(input => {
        input.classList.remove('error');
    });
    const messageEl = document.getElementById('form-message');
    if (messageEl) {
        messageEl.style.display = 'none';
        messageEl.textContent = '';
    }
}

// =========================
// FETCH WITH ERROR HANDLING
// =========================
// NOTE: fetchWithErrorHandling was used for backend calls; not needed now

// =========================
// REAL-TIME FORM VALIDATION
// =========================
function setupRealTimeValidation() {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !isValidEmail(this.value)) {
                showFieldError('email', 'Please enter a valid email address');
            } else {
                clearFieldError('email');
            }
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('blur', function() {
            if (this.value && this.value.length < 6) {
                showFieldError('password', 'Password must be at least 6 characters long');
            } else {
                clearFieldError('password');
            }
        });
    }

        if (confirmPasswordInput && passwordInput) {
            confirmPasswordInput.addEventListener('blur', function() {
                if (this.value && this.value !== passwordInput.value) {
                    showFieldError('confirm-password', 'Passwords do not match');
                } else {
                    clearFieldError('confirm-password');
                }
            });
        }
    }

// =========================
// SMOOTH SCROLLING
// =========================
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// =========================
// NAVBAR SCROLL EFFECT
// =========================
function setupNavbarScrollEffect() {
    const header = document.querySelector('.header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        header.style.background = currentScrollY > 10 ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.95)';
        header.style.backdropFilter = currentScrollY > 10 ? 'blur(20px)' : 'blur(10px)';
    });
}

// =========================
// SCROLL ANIMATIONS
// =========================
function setupScrollAnimations() {
    const animatedElements = document.querySelectorAll('.feature-card, .food-card');
    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    animatedElements.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// =========================
// BUTTON LOADING STATE
// =========================
function setButtonLoading(button, isLoading) {
    if (!button) return;
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');

    if (isLoading) {
        button.disabled = true;
        if (btnText) btnText.style.display = 'none';
        if (btnLoading) btnLoading.style.display = 'inline';
    } else {
        button.disabled = false;
        if (btnText) btnText.style.display = 'inline';
        if (btnLoading) btnLoading.style.display = 'none';
    }
}

// Auth handlers removed (frontend-only app)


// =========================
// LOAD FOODS (FRONTEND-ONLY)
// =========================
// Note: Authentication is removed; no user info is required

async function loadFoods() {
    const loadingMessageEl = document.getElementById('loading-message');
    const quizContainerEl = document.getElementById('quiz-container');
    try {
        const resp = await fetch('foods.json');
        const data = await resp.json();
        if (Array.isArray(data)) {
            foods = data;
            renderFoods();
            if (loadingMessageEl) loadingMessageEl.style.display = 'none';
            if (quizContainerEl) quizContainerEl.style.display = 'block';
        } else {
            throw new Error('Invalid foods.json format');
        }
    } catch (err) {
        console.error('Load foods error:', err);
        if (loadingMessageEl) loadingMessageEl.innerHTML = '<p class="error">Failed to load foods.json</p>';
    }
}

// =========================
// RENDER FOOD CARDS
// =========================
function renderFoods() {
    const grid = document.getElementById('foods-grid');
    if (!grid) return;
    grid.innerHTML = '';
    foods.forEach(food => grid.appendChild(createFoodCard(food)));
    setupScrollAnimations(); // Re-run for dynamically added cards
}

function createFoodCard(food) {
    const card = document.createElement('div');
    card.className = 'food-card';
    card.dataset.foodId = food.id;
    const isExplored = exploredFoods.has(food.id);

    card.innerHTML = `
        <div class="food-card-inner">
            <div class="food-card-front">
                <h3>${food.name}</h3>
                <div class="food-emoji">${getFoodEmoji(food.name)}</div>
                <p class="card-hint">Click to reveal calories</p>
            </div>
            <div class="food-card-back">
                <h3>${food.name}</h3>
                <div class="calorie-info">
                    <span class="calories">${food.calories}</span>
                    <span class="calories-label">calories</span>
                </div>
                <p class="serving-size">per ${food.unit}</p>
                <div class="explored-badge">✓ Explored</div>
            </div>
        </div>
    `;
    if (isExplored) card.classList.add('explored');

    card.addEventListener('click', () => {
        if (!exploredFoods.has(food.id)) {
            exploreFood(food.id);
        }
        card.classList.toggle('flipped');
    });
    return card;
}

function getFoodEmoji(name) {
    const map = {
        // Fruits
        'Banana':'🍌','Apple':'🍎','Avocado':'🥑','Orange':'🍊','Mango':'🥭','Grapes':'🍇',
        'Strawberry':'🍓','Pineapple':'🍍','Watermelon':'🍉','Kiwi':'🥝','Peach':'🍑','Pear':'🍐',
        'Cherry':'🍒','Blueberry':'🫐','Raspberry':'🫐','Blackberry':'🫐','Cantaloupe':'🍈',
        'Papaya':'🥭','Pomegranate':'🍎','Coconut':'🥥',
        // Vegetables
        'Broccoli':'🥦','Sweet Potato':'🍠','Spinach':'🥬','Carrot':'🥕','Cauliflower':'🥬',
        'Tomato':'🍅','Bell Pepper':'🫑','Cucumber':'🥒','Onion':'🧅','Potato':'🥔','Cabbage':'🥬',
        'Lettuce':'🥬','Green Beans':'🫛','Corn':'🌽','Peas':'🫛','Asparagus':'🫛','Zucchini':'🥒',
        'Eggplant':'🍆','Mushroom':'🍄','Radish':'🥕','Beetroot':'🥕','Kale':'🥬','Celery':'🥬',
        // Grains
        'White Rice':'🍚','Quinoa':'🌾','Oatmeal':'🥣','Brown Rice':'🍚','Barley':'🌾',
        'Wheat Bread':'🍞','Pasta':'🍝','Couscous':'🌾','Bulgur':'🌾','Buckwheat':'🌾',
        'Millet':'🌾','Wild Rice':'🍚','Cornmeal':'🌽','Rye Bread':'🍞','Whole Wheat Pasta':'🍝',
        'Spelt':'🌾','Amaranth':'🌾','Teff':'🌾','Farro':'🌾','Freekeh':'🌾','Kamut':'🌾',
        // Dairy
        'Whole Milk':'🥛','Greek Yogurt':'🥛','Cheddar Cheese':'🧀','Paneer (Cottage Cheese)':'🧀',
        'Butter Milk':'🥛','Skim Milk':'🥛','2% Milk':'🥛','Mozzarella Cheese':'🧀','Swiss Cheese':'🧀',
        'Feta Cheese':'🧀','Ricotta Cheese':'🧀','Cream Cheese':'🧀','Butter':'🧈','Heavy Cream':'🥛',
        'Sour Cream':'🥛','Yogurt (Plain)':'🥛','Kefir':'🥛','Ice Cream (Vanilla)':'🍨','Frozen Yogurt':'🍨',
        'Cream':'🥛','Half and Half':'🥛','Evaporated Milk':'🥛','Condensed Milk':'🥛','Goat Cheese':'🧀','Brie Cheese':'🧀'
    };
    return map[name] || '🍽️';
}

// =========================
// EXPLORE FOOD & STATS
// =========================
function exploreFood(foodId) {
    if (exploredFoods.has(foodId)) return;

    exploredFoods.add(foodId);
    updateStats();
    document.querySelector(`[data-food-id="${foodId}"]`)?.classList.add('explored');

    if (exploredFoods.size === foods.length) {
        setTimeout(() => {
            const completionMessage = document.getElementById('completion-message');
            if(completionMessage) completionMessage.style.display = 'block';
            confettiAnimation();
        }, 1000);
    }
}

function updateStats() {
    const exploredEl = document.getElementById('foods-explored');
    const completionEl = document.getElementById('completion-rate');
    if (!exploredEl || !completionEl || foods.length === 0) return;

    const explored = exploredFoods.size;
    const total = foods.length;
    exploredEl.textContent = explored;
    completionEl.textContent = `${Math.round((explored/total)*100)}%`;
}

function resetQuiz() {
    exploredFoods.clear();
    updateStats();
    document.querySelectorAll('.food-card').forEach(card => card.classList.remove('explored', 'flipped'));
    const completionMessage = document.getElementById('completion-message');
    if(completionMessage) completionMessage.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================
// CONFETTI
// =========================
function confettiAnimation() {
    const colors = ['#ff6b6b','#4ecdc4','#45b7d1','#96ceb4','#ffeaa7'];
    for(let i=0; i<50; i++){
        setTimeout(() => createConfetti(colors[Math.floor(Math.random() * colors.length)]), i * 50);
    }
}

function createConfetti(color) {
    const c = document.createElement('div');
    c.style.cssText = `
        position: fixed; top: 0; left: ${Math.random()*100}vw;
        width: 10px; height: 10px; background: ${color};
        pointer-events: none; z-index: 1000; border-radius: 50%;
        animation: confetti-fall 3s linear forwards;
    `;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3000);
}

// Add confetti animation CSS
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
@keyframes confetti-fall {
    0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}
`;
document.head.appendChild(confettiStyle);

// No logout in frontend-only mode

// =========================
// PAGE INITIALIZATION
// =========================
document.addEventListener('DOMContentLoaded', () => {
    // === Functions for all pages ===
    setupSmoothScrolling();
    setupNavbarScrollEffect();
    setupScrollAnimations();
    setupRealTimeValidation();

    // Ensure navigation to quiz works reliably
    document.querySelectorAll('a[href="quiz.html"]').forEach(link => {
        link.addEventListener('click', (e) => {
            // Fallback navigation to avoid any interference
            e.preventDefault();
            window.location.href = 'quiz.html';
        });
    });

    // === Page-specific logic ===
    // Login/Register no longer exist in frontend-only mode
    
    // Remove leftover logout wiring (no auth in frontend-only mode)

    // If we are on the quiz page (identified by the presence of a quiz container)
    const quizContainer = document.getElementById('quiz-container');
    if (quizContainer) {
        loadFoods();
        // The reset button in quiz.html has an onclick attribute, so it doesn't need a listener here.
        // We can add it for consistency if we remove the onclick attribute:
        // const resetButton = document.querySelector('#completion-message button');
        // if(resetButton) resetButton.addEventListener('click', resetQuiz);
    }
});

// =========================
// HIGHEST-CALORIE GAME
// =========================
function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function selectFoodsForRound(size = 30) {
    // respect category and limit to 20
    const pool = buildCategoryFilteredFoods();
    const chosenSize = Math.min(20, Math.min(size, pool.length));
    const shuffled = shuffleArray(pool).slice(0, chosenSize);
    currentRoundFoods = shuffled;
    const highest = currentRoundFoods.reduce((max, f) => f.calories > max.calories ? f : max, currentRoundFoods[0]);
    correctFoodId = highest.id;
}

function renderHighestCalorieRound() {
    const grid = document.getElementById('foods-grid');
    if (!grid) return;
    grid.innerHTML = '';

    currentRoundFoods.forEach(food => {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.dataset.foodId = food.id;
        card.innerHTML = `
            <div class="food-card-inner">
                <div class="food-card-front">
                    <h3>${food.name}</h3>
                    <div class="food-emoji">${getFoodEmoji(food.name)}</div>
                    <p class="card-hint">Pick the highest calories</p>
                </div>
                <div class="food-card-back">
                    <h3>${food.name}</h3>
                    <div class="calorie-info">
                        <span class="calories">${food.calories}</span>
                        <span class="calories-label">calories</span>
                    </div>
                    <p class="serving-size">per ${food.unit}</p>
                </div>
            </div>
        `;
        card.addEventListener('click', () => {
            card.classList.add('flipped');
            checkHighestSelection(food.id, card);
        });
        grid.appendChild(card);
    });

    setupScrollAnimations();
}

function showGameMessage(text, type = 'info') {
    const el = document.getElementById('game-message');
    if (!el) return;
    el.textContent = text;
    el.className = `game-message ${type}`;
    el.style.display = 'block';
}

function hideGameMessage() {
    const el = document.getElementById('game-message');
    if (!el) return;
    el.style.display = 'none';
}

function startHighestCalorieGame(size = 30) {
    hideGameMessage();
    const tryAgainBtn = document.getElementById('try-again-btn');
    if (tryAgainBtn) tryAgainBtn.style.display = 'none';

    selectFoodsForRound(size);
    renderHighestCalorieRound();
}

function checkHighestSelection(foodId, cardEl) {
    if (foodId === correctFoodId) {
        cardEl.classList.add('correct');
        showGameMessage('Correct! That is the highest-calorie food in the list.', 'success');
        revealCalories(cardEl, currentRoundFoods.find(f => f.id === foodId));
        confettiAnimation();
        const tryAgainBtn = document.getElementById('try-again-btn');
        if (tryAgainBtn) {
            tryAgainBtn.textContent = 'Play Again (Shuffle)';
            tryAgainBtn.style.display = 'inline-block';
        }
    } else {
        cardEl.classList.add('incorrect');
        showGameMessage('Not quite. Try again! The list has been shuffled.', 'error');
        const tryAgainBtn = document.getElementById('try-again-btn');
        if (tryAgainBtn) tryAgainBtn.style.display = 'inline-block';
        // Shuffle and rerender for a fresh attempt using current category
        selectFoodsForRound(currentRoundFoods.length);
        renderHighestCalorieRound();
    }
}

function revealCalories(cardEl, food) {
    const back = document.createElement('div');
    back.className = 'food-card-back';
    back.innerHTML = `
        <h3>${food.name}</h3>
        <div class="calorie-info">
            <span class="calories">${food.calories}</span>
            <span class="calories-label">calories</span>
        </div>
        <p class="serving-size">per ${food.unit}</p>
    `;
    const inner = cardEl.querySelector('.food-card-inner');
    if (inner) inner.appendChild(back);
}

// Hook Try Again button if present
document.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.id === 'try-again-btn') {
        hideGameMessage();
        startHighestCalorieGame(currentRoundFoods.length || 30);
    }
    // 1000-calorie mode buttons
    if (target && target.id === 'start-1000-btn') {
        start2000CaloriesGame();
    }
    if (target && target.id === 'retry-1000-btn') {
        start2000CaloriesGame();
    }
    if (target && target.id === 'start-highest-btn') {
        isHighestModeActive = true;
        startHighestCalorieGame(20);
    }
});

// =========================
// 2000 CALORIES IN 6 CLICKS GAME
// =========================
function buildCategoryFilteredFoods() {
    // For "all" show 20 shuffled from all foods
    if (activeCategory === 'all') return shuffleArray(foods).slice(0, 20);
    // For a specific category, show that category (limit to 20 later when rendering)
    return foods.filter(f => (f.category || 'other') === activeCategory);
}

function render2000GameList() {
    const grid = document.getElementById('foods-grid');
    if (!grid) return;
    grid.innerHTML = '';
    // Limit to 20 foods
    const pool = shuffleArray(buildCategoryFilteredFoods()).slice(0, 20);
    pool.forEach(food => {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.dataset.foodId = food.id;
        card.innerHTML = `
            <div class="food-card-inner">
                <div class="food-card-front">
                    <h3>${food.name}</h3>
                    <div class="food-emoji">${getFoodEmoji(food.name)}</div>
                    <p class="card-hint">Click to add calories</p>
                </div>
                <div class="food-card-back">
                    <h3>${food.name}</h3>
                    <div class="calorie-info">
                        <span class="calories">${food.calories}</span>
                        <span class="calories-label">calories</span>
                    </div>
                    <p class="serving-size">per ${food.unit}</p>
                </div>
            </div>
        `;
        card.addEventListener('click', () => handle2000Pick(food, card));
        grid.appendChild(card);
    });
    setupScrollAnimations();
}

function update2000Stats() {
    const msg = document.getElementById('game-message');
    if (!msg) return;
    msg.style.display = 'block';
    msg.className = 'game-message info';
    msg.textContent = `Target: ${targetCalories} cal | Picked: ${accumulatedCalories} cal | Clicks left: ${remainingClicks}`;
}

function start2000CaloriesGame() {
    accumulatedCalories = 0;
    remainingClicks = 5;
    targetCalories = 1000;
    pickedFoodIds2000.clear();
    is2000ModeActive = true;
    hideGameMessage();
    const retry = document.getElementById('retry-1000-btn');
    if (retry) retry.style.display = 'none';
    render2000GameList();
    update2000Stats();
}

function handle2000Pick(food, cardEl) {
    if (remainingClicks <= 0) return;
    if (pickedFoodIds2000.has(food.id)) return; // prevent double count
    pickedFoodIds2000.add(food.id);
    remainingClicks -= 1;
    accumulatedCalories += food.calories;

    // flip and reveal
    cardEl.classList.add('flipped');
    // ensure back exists already from render; if not, fallback reveal
    if (!cardEl.querySelector('.food-card-back')) {
        revealCalories(cardEl, food);
        cardEl.classList.add('flipped');
    }
    update2000Stats();

    if (accumulatedCalories === targetCalories) {
        showGameMessage('Perfect! You hit exactly 1000 calories! 🎉', 'success');
        confettiAnimation();
        const retry = document.getElementById('retry-1000-btn');
        if (retry) retry.style.display = 'inline-block';
        remainingClicks = 0;
        return;
    }

    if (remainingClicks === 0) {
        if (accumulatedCalories < targetCalories) {
            showGameMessage(`So close! You reached ${accumulatedCalories} calories. Try again.`, 'error');
        } else {
            showGameMessage(`You exceeded the target with ${accumulatedCalories} calories. Try again.`, 'error');
        }
        const retry = document.getElementById('retry-1000-btn');
        if (retry) retry.style.display = 'inline-block';
    }
}

// Category selection wiring
document.addEventListener('change', (e) => {
    const target = e.target;
    if (target && target.id === 'category-select') {
        activeCategory = target.value || 'all';
        // Show only opted category: restart or preview list
        if (is2000ModeActive) {
            start2000CaloriesGame();
        } else if (isHighestModeActive) {
            startHighestCalorieGame(20);
        } else {
            // render a preview grid (non-interactive) by temporarily rendering and disabling picks
            render2000GameList();
            // disable picks until game starts
            document.querySelectorAll('.food-card').forEach(card => {
                const clone = card.cloneNode(true);
                card.parentNode.replaceChild(clone, card);
            });
        }
    }
});