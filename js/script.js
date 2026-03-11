// 전역 변수로 분리된 데이터를 저장합니다.
let categoriesData = null;
let productsData = null;
let recommendationsData = null;
let currentSlide = 0; 

document.addEventListener('DOMContentLoaded', async () => {
    console.log("🚀 자바스크립트 로드 및 데이터 분리 페치 시작");

    try {
        // 3개의 JSON 파일을 동시에 병렬로 불러옵니다.
        const [catRes, prodRes, recRes] = await Promise.all([
            fetch('./data/categories.json'),
            fetch('./data/products.json'),
            fetch('./data/recommendations.json')
        ]);

        // 모든 응답이 정상인지 확인
        if (!catRes.ok || !prodRes.ok || !recRes.ok) throw new Error("데이터 파일 중 일부를 찾을 수 없습니다.");

        categoriesData = await catRes.json();
        productsData = await prodRes.json();
        recommendationsData = await recRes.json();

        // 1. 초기 화면 렌더링 (데이터가 로드된 후 실행)
        initPage();

        // 2. 검색 이벤트 연결
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');

        searchBtn.addEventListener('click', () => performSearch(searchInput.value));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch(searchInput.value);
        });

        // 3. 자동 슬라이더 및 스크롤 초기화
        startAutoSlide();
        initSmoothScroll();

    } catch (error) {
        console.error("❌ 데이터 로드 에러:", error.message);
    }
});

// --- 슬라이더 및 스크롤 함수 (기존과 동일) ---
function moveSlide(direction) {
    const wrapper = document.getElementById('sliderWrapper');
    if (!wrapper) return;
    currentSlide = (currentSlide + direction + 3) % 3; 
    wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
}

function startAutoSlide() {
    setInterval(() => moveSlide(1), 3000);
}

function initSmoothScroll() {
    document.querySelectorAll('.main-nav a').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// --- 렌더링 로직 (분리된 데이터 사용) ---
function initPage() {
    // 각각의 데이터 객체에서 필요한 리스트를 꺼내어 렌더링합니다.
    renderCats(categoriesData.categories);
    renderItems(productsData.mdProducts, 'mdList');
    renderItems(productsData.springProducts, 'springList');
    renderItems(productsData.newArrivals, 'newList');
    renderItems(productsData.wonderSpoon, 'wonderList');
    renderItems(productsData.regularMeals, 'regularList');
    renderBest(productsData.weeklyBest, 'bestList');
    renderRec(recommendationsData.customerRec);
    
    document.querySelectorAll('.section, .wonder-spoon-wrap').forEach(sec => sec.style.display = 'block');
}

// 🔍 검색 수행 함수 (productsData 내의 모든 상품 검색)
function performSearch(keyword) {
    const term = keyword.trim().toLowerCase();
    if (term === "") {
        initPage();
        return;
    }

    // productsData 안에 있는 모든 배열을 합쳐서 검색합니다.
    const everyProduct = [
        ...productsData.mdProducts,
        ...productsData.springProducts,
        ...productsData.newArrivals,
        ...productsData.wonderSpoon,
        ...productsData.regularMeals,
        ...productsData.weeklyBest
    ];

    const filtered = everyProduct.filter(item => item.name.toLowerCase().includes(term));

    const mdContainer = document.getElementById('mdList');
    const sections = document.querySelectorAll('.section, .wonder-spoon-wrap');
    sections.forEach(sec => sec.style.display = 'none');
    
    const resultSection = mdContainer.closest('.section');
    resultSection.style.display = 'block';
    resultSection.querySelector('h2').innerText = `'${keyword}' 검색 결과`;

    if (filtered.length > 0) {
        renderItems(filtered, 'mdList');
    } else {
        mdContainer.innerHTML = `<div style="grid-column: 1/-1; padding: 100px 0; color: #999;">검색 결과가 없습니다. 😥</div>`;
    }
}

// --- 공통 렌더링 함수들 (기존과 동일) ---
function renderItems(items, targetId) {
    const container = document.getElementById(targetId);
    if (!container) return;
    container.innerHTML = items.map(i => `
        <div class="card">
            <a href="product-detail.html?name=${encodeURIComponent(i.name)}" style="text-decoration:none; color:inherit;">
                <div class="img-box">
                    <img src="${encodeURI(i.img)}" onerror="this.src='https://via.placeholder.com/200'">
                    ${i.discount ? `<div class="badge">${i.discount}</div>` : ''}
                </div>
                <div class="info">
                    <div style="font-weight:bold; font-size:14px; margin-top:10px;">${i.name}</div>
                    <div style="color:#e33; font-weight:800;">${i.price.toLocaleString()}원</div>
                </div>
            </a>
        </div>
    `).join('');
}

function renderCats(items) {
    const nav = document.getElementById('catNav');
    if (nav) nav.innerHTML = items.map(c => `<div class="cat-item"><div class="cat-img"><img src="${encodeURI(c.img)}"></div><p style="font-size:12px;">${c.name}</p></div>`).join('');
}

function renderBest(items, targetId) {
    const container = document.getElementById(targetId);
    if (container) container.innerHTML = items.map(i => `<div class="card"><div class="img-box"><div class="rank">${i.rank}</div><img src="${encodeURI(i.img)}"></div><div style="font-size:12px; font-weight:bold; margin-top:5px;">${i.name}</div></div>`).join('');
}

function renderRec(rec) {
    const box = document.getElementById('recContent');
    if (box) box.innerHTML = `<div class="rec-box"><div class="rec-left"><img src="${encodeURI(rec.mainImg)}"></div><div class="rec-right"><h4>${rec.userName}님의 장바구니</h4><p>"${rec.comment}"</p></div></div>`;
}