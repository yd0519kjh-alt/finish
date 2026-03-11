let currentPrice = 0;

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const pName = urlParams.get('name'); // URL에서 ?name= 뒤의 값을 읽음

    if (!pName) return;

    try {
        const res = await fetch('./data/products.json');
        const data = await res.json();
        
        // 1. 모든 카테고리 상품을 하나로 합쳐서 검색 범위를 넓힙니다.
        const allProducts = [
            ...(data.mdProducts || []),
            ...(data.springProducts || []),
            ...(data.newArrivals || []),
            ...(data.wonderSpoon || []),
            ...(data.regularMeals || []),
            ...(data.weeklyBest || [])
        ];
        
        const product = allProducts.find(item => item.name === pName);

        if (product) {
            renderPage(product);
        } else {
            document.getElementById('pName').innerText = "상품을 찾을 수 없습니다.";
        }
    } catch (e) { console.error("데이터 로드 실패", e); }
});
function renderPage(p) {
    currentPrice = p.price;
    
    // 1. 상단 기본 정보 교체
    document.getElementById('pName').innerText = p.name;
    document.getElementById('pPrice').innerText = p.price.toLocaleString() + '원';
    document.getElementById('productImgBox').innerHTML = `<img src="${p.img}">`;

    // 2. 중앙 상세 설명 영역 교체 (여기가 중요!)
    // 데이터(products.json)에 해당 항목이 있으면 넣고, 없으면 비워둡니다.
    document.getElementById('infoTitle').innerText = p.name;
    document.getElementById('infoSub').innerText = p.infoSub || ""; 
    document.getElementById('infoMain').innerText = p.infoMain || "";
    document.getElementById('detailVisual').innerHTML = `<img src="${p.img}" alt="${p.name}">`;

    updateTotal();
}

function changeQty(n) {
    const input = document.getElementById('qtyInput');
    let val = parseInt(input.value) + n;
    if (val < 1) val = 1;
    input.value = val;
    updateTotal();
}

function updateTotal() {
    const qty = parseInt(document.getElementById('qtyInput').value);
    document.getElementById('totalPrice').innerText = (currentPrice * qty).toLocaleString() + '원';
}

function openTab(evt, tabName) {
    const contents = document.getElementsByClassName("tab-content");
    for (let i = 0; i < contents.length; i++) { contents[i].style.display = "none"; }
    const tabs = document.querySelectorAll(".detail-tab-menu li");
    tabs.forEach(tab => tab.classList.remove("active"));
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.classList.add("active");
}