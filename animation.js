const PRODUCTS_PER_CYCLE = 4;
let PRODUCTS = [];
let currentBatchIndex = 0;

// Initialize GSAP
gsap.registerPlugin(CustomEase);

// Configuration
const CONFIG = {
    entrance_duration: 2,
    idle_duration: 7,
    exit_duration: 1,
};

// Weather Effects
function initWeatherEffects() {
    initRain();
    initSun();
    initClouds();
    updateTime();
    setInterval(updateTime, 1000);
}

function initClouds() {
    const container = document.getElementById('clouds-container');
    const cloudCount = 5;

    for (let i = 0; i < cloudCount; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud';
        cloud.style.position = 'absolute';
        cloud.style.top = `${Math.random() * 400}px`;
        cloud.style.left = `-300px`;
        cloud.style.width = `${Math.random() * 200 + 200}px`;
        cloud.style.height = `${Math.random() * 100 + 100}px`;
        cloud.style.background = 'rgba(255, 255, 255, 0.05)';
        cloud.style.borderRadius = '100px';
        cloud.style.filter = 'blur(40px)';
        container.appendChild(cloud);

        gsap.to(cloud, {
            x: 2500,
            duration: Math.random() * 40 + 60,
            repeat: -1,
            ease: 'none',
            delay: Math.random() * 50
        });
    }
}

function initRain() {
    const svg = document.getElementById('rain-svg');
    const dropCount = 100;

    for (let i = 0; i < dropCount; i++) {
        const drop = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        drop.setAttribute('class', 'raindrop');
        drop.setAttribute('width', '2');
        drop.setAttribute('height', Math.random() * 20 + 10);
        drop.setAttribute('x', Math.random() * 1920);
        drop.setAttribute('y', -50);
        svg.appendChild(drop);

        animateDrop(drop);
    }
}

function animateDrop(drop) {
    gsap.to(drop, {
        y: 1100,
        duration: Math.random() * 0.5 + 0.5,
        ease: 'none',
        repeat: -1,
        delay: Math.random() * 2
    });
}

function initSun() {
    const raysGroup = document.getElementById('rays-group');
    const rayCount = 12;

    for (let i = 0; i < rayCount; i++) {
        const ray = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        const angle = (i / rayCount) * Math.PI * 2;
        const x1 = 200 + Math.cos(angle) * 70;
        const y1 = 200 + Math.sin(angle) * 70;
        const x2 = 200 + Math.cos(angle) * 150;
        const y2 = 200 + Math.sin(angle) * 150;

        ray.setAttribute('x1', x1);
        ray.setAttribute('y1', y1);
        ray.setAttribute('x2', x2);
        ray.setAttribute('y2', y2);
        ray.setAttribute('stroke', 'rgba(255, 230, 100, 0.3)');
        ray.setAttribute('stroke-width', '4');
        ray.setAttribute('stroke-linecap', 'round');
        raysGroup.appendChild(ray);
    }

    gsap.to('#sun-rays', {
        rotation: 360,
        duration: 20,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%'
    });
}

function updateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    document.getElementById('current-time').innerText = timeStr;
}

// Product Loading
async function loadProducts() {
    try {
        const response = await fetch('./products.json');
        const data = await response.json();
        PRODUCTS = data.products || [];
        if (PRODUCTS.length === 0) {
            console.warn('No products found in products.json');
        }
        startCycle();
    } catch (error) {
        console.error('Error loading products.json:', error);
        // Fallback for testing if products.json is missing in some environments
        // But the system instructions say it WILL be injected.
    }
}

function getBatch(index) {
    const start = (index * PRODUCTS_PER_CYCLE) % Math.max(PRODUCTS.length, 1);
    const batch = [];
    for (let i = 0; i < PRODUCTS_PER_CYCLE; i++) {
        if (PRODUCTS.length > 0) {
            batch.push(PRODUCTS[(start + i) % PRODUCTS.length]);
        }
    }
    return batch;
}

function renderBatch(batch) {
    const spotlightContainer = document.getElementById('spotlight-container');
    const forecastContainer = document.getElementById('forecast-container');

    spotlightContainer.innerHTML = '';
    forecastContainer.innerHTML = '';

    if (batch.length === 0) return;

    // Main spotlight (first product)
    const main = batch[0];
    const spotlightCard = document.createElement('div');
    spotlightCard.className = 'spotlight-card';
    spotlightCard.innerHTML = `
        <div class="spotlight-meta">${main.meta || 'Featured Atmospheric Item'}</div>
        <img class="spotlight-image" src="${main.image_url}" alt="${main.name}">
        <div class="spotlight-info">
            <h1 class="spotlight-name">${main.name}</h1>
            <div class="spotlight-price">${main.price}</div>
        </div>
    `;
    spotlightContainer.appendChild(spotlightCard);

    // Forecast (next 3 products)
    batch.slice(1).forEach((product, i) => {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <img class="forecast-image" src="${product.image_url}" alt="${product.name}">
            <div class="forecast-info">
                <div class="forecast-name">${product.name}</div>
                <div class="forecast-price">${product.price}</div>
            </div>
        `;
        forecastContainer.appendChild(card);
    });
}

function animateCycle(index) {
    const batch = getBatch(index);
    renderBatch(batch);

    const tl = gsap.timeline({
        onComplete: () => {
            currentBatchIndex++;
            animateCycle(currentBatchIndex);
        }
    });

    // Entrance
    tl.from('.spotlight-card', {
        x: -100,
        opacity: 0,
        duration: 1.5,
        ease: 'power4.out'
    }, 'start');

    tl.from('.forecast-card', {
        x: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
    }, 'start+=0.5');

    tl.from('.spotlight-image', {
        scale: 0.8,
        opacity: 0,
        duration: 1.2,
        ease: 'back.out(1.7)'
    }, 'start+=0.8');

    // Living moment (idle animation)
    tl.to('.spotlight-image', {
        y: -20,
        duration: 3,
        repeat: 1,
        yoyo: true,
        ease: 'sine.inOut'
    }, 'start+=2');

    // Exit
    tl.to('.spotlight-card', {
        x: -1500,
        opacity: 0,
        duration: 1,
        ease: 'power4.in'
    }, `start+=${CONFIG.entrance_duration + CONFIG.idle_duration}`);

    tl.to('.forecast-card', {
        x: 1500,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.in'
    }, `-=0.8`);

    return tl;
}

function startCycle() {
    initWeatherEffects();
    initDetailedWeather();
    animateCycle(0);
}

function initDetailedWeather() {
    const dashboard = document.getElementById('weather-dashboard');
    const weatherData = {
        temp: 40,
        high: 41,
        low: 24,
        humidity: 17,
        wind: '5 mph W',
        pressure: '1005 hPa',
        uv: '10 (Very High)',
        visibility: '2 mi'
    };

    dashboard.innerHTML = `
        <div class="weather-main">
            <div class="current-temp">${weatherData.temp}<span class="temp-unit">°C</span></div>
            <div class="condition-text">Mostly Cloudy / Haze</div>
        </div>
        <div class="weather-details">
            <div class="detail-item">
                <span class="detail-label">Humidity</span>
                <span class="detail-value">${weatherData.humidity}%</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Wind</span>
                <span class="detail-value">${weatherData.wind}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Pressure</span>
                <span class="detail-value">${weatherData.pressure}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">UV Index</span>
                <span class="detail-value">${weatherData.uv}</span>
            </div>
        </div>
        <div class="forecast-mini">
            <div class="forecast-day">
                <span class="day-name">Fri</span>
                <span class="day-temp">42° / 26°</span>
            </div>
            <div class="forecast-day">
                <span class="day-name">Sat</span>
                <span class="day-temp">40° / 25°</span>
            </div>
            <div class="forecast-day">
                <span class="day-name">Sun</span>
                <span class="day-temp">39° / 24°</span>
            </div>
        </div>
    `;

    gsap.from(dashboard, {
        x: 100,
        opacity: 0,
        duration: 1.5,
        ease: 'power4.out',
        delay: 0.5
    });
}

window.addEventListener('DOMContentLoaded', loadProducts);
