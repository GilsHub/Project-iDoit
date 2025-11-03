// DOM Elements
const currentDate = document.getElementById('currentDate');
const darkModeToggle = document.getElementById('darkModeToggle');
const currentTimeEl = document.getElementById('currentTime');
const locationEl = document.getElementById('location');
const temperatureEl = document.getElementById('temperature');
const weatherIconEl = document.querySelector('.weather-icon');
const appMenuBtn = document.getElementById('appMenuBtn');
const dropdownMenu = document.getElementById('dropdownMenu');

// Diary specific elements
const writeSection = document.getElementById('writeSection');
const listSection = document.getElementById('listSection');
const detailSection = document.getElementById('detailSection');
const newDiaryBtn = document.getElementById('newDiaryBtn');
const closeWriteBtn = document.getElementById('closeWriteBtn');
const saveDiaryBtn = document.getElementById('saveDiaryBtn');
const cancelBtn = document.getElementById('cancelBtn');
const diaryTitle = document.getElementById('diaryTitle');
const diaryContent = document.getElementById('diaryContent');
const imageUpload = document.getElementById('imageUpload');
const imagePreview = document.getElementById('imagePreview');
const diaryList = document.getElementById('diaryList');
const backBtn = document.getElementById('backBtn');
const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');
const writeTitle = document.getElementById('writeTitle');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');

// State
let diaries = [];
let currentDiaryId = null;
let isEditMode = false;
let uploadedImages = [];
let currentPage = 1;
const itemsPerPage = 5;
let searchQuery = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayDate();
    loadDarkMode();
    updateTime();
    setInterval(updateTime, 1000);
    getLocationAndWeather();
    loadDiaries();
    renderDiaryList();
});

// Display current date
function displayDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('ko-KR', options);
}

// Dark Mode Functions
function loadDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
}

darkModeToggle.addEventListener('change', toggleDarkMode);

// Menu Bar Functions
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    currentTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
}

const weatherIcons = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Snow': '❄️',
    'Thunderstorm': '⛈️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️'
};

async function getLocationAndWeather() {
    if (!navigator.geolocation) {
        locationEl.textContent = 'Location unavailable';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                const geoResponse = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
                );
                const geoData = await geoResponse.json();
                const city = geoData.address.city || geoData.address.town || geoData.address.village || 'Unknown';
                locationEl.textContent = city;
                temperatureEl.textContent = '23°C';
                weatherIconEl.textContent = '☀️';
            } catch (error) {
                locationEl.textContent = 'Seoul';
                temperatureEl.textContent = '23°C';
                weatherIconEl.textContent = '☀️';
            }
        },
        () => {
            locationEl.textContent = 'Seoul';
            temperatureEl.textContent = '23°C';
            weatherIconEl.textContent = '☀️';
        }
    );
}

// Dropdown Menu
appMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownMenu.classList.toggle('show');
});

document.addEventListener('click', (e) => {
    if (!appMenuBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownMenu.classList.remove('show');
    }
});

dropdownMenu.addEventListener('click', (e) => {
    e.stopPropagation();
});

// Diary Functions
function loadDiaries() {
    const savedDiaries = localStorage.getItem('diaries');
    if (savedDiaries) {
        diaries = JSON.parse(savedDiaries);
    }
}

function saveDiaries() {
    localStorage.setItem('diaries', JSON.stringify(diaries));
}

function getFilteredDiaries() {
    if (!searchQuery.trim()) {
        return diaries;
    }

    return diaries.filter(diary =>
        diary.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
}

function renderDiaryList() {
    const filteredDiaries = getFilteredDiaries();

    if (diaries.length === 0) {
        diaryList.innerHTML = `
            <div class="empty-state">
                <p>아직 작성된 일기가 없습니다</p>
                <small>새 일기를 작성해보세요!</small>
            </div>
        `;
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    if (filteredDiaries.length === 0) {
        diaryList.innerHTML = `
            <div class="empty-state">
                <p>검색 결과가 없습니다</p>
                <small>다른 키워드로 검색해보세요</small>
            </div>
        `;
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    // 페이지네이션 계산
    const totalPages = Math.ceil(filteredDiaries.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentDiaries = filteredDiaries.slice(startIndex, endIndex);

    diaryList.innerHTML = currentDiaries.map(diary => {
        const previewText = diary.content.substring(0, 100);
        const imagesHTML = diary.images && diary.images.length > 0
            ? `<div class="diary-card-images">
                ${diary.images.slice(0, 3).map(img => `<img src="${img}" class="diary-card-image" alt="diary image">`).join('')}
               </div>`
            : '';

        return `
            <div class="diary-card" data-diary-id="${diary.id}">
                <h3 class="diary-card-title">${diary.title}</h3>
                <p class="diary-card-date">${new Date(diary.createdAt).toLocaleDateString('ko-KR')}</p>
                <p class="diary-card-preview">${previewText}${diary.content.length > 100 ? '...' : ''}</p>
                ${imagesHTML}
            </div>
        `;
    }).join('');

    // 일기 카드 클릭 이벤트 추가
    document.querySelectorAll('.diary-card').forEach(card => {
        card.addEventListener('click', () => {
            const diaryId = parseInt(card.dataset.diaryId);
            viewDiary(diaryId);
        });
    });

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');

    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let paginationHTML = `
        <button class="pagination-btn prev-btn" ${currentPage === 1 ? 'disabled' : ''}>
            이전
        </button>
    `;

    // 페이지 번호 버튼
    for (let i = 1; i <= totalPages; i++) {
        paginationHTML += `
            <button class="pagination-btn page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">
                ${i}
            </button>
        `;
    }

    paginationHTML += `
        <button class="pagination-btn next-btn" ${currentPage === totalPages ? 'disabled' : ''}>
            다음
        </button>
    `;

    pagination.innerHTML = paginationHTML;

    // 페이지네이션 버튼 이벤트 추가
    const prevBtn = pagination.querySelector('.prev-btn');
    const nextBtn = pagination.querySelector('.next-btn');
    const pageButtons = pagination.querySelectorAll('.page-btn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => changePage(currentPage - 1));
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => changePage(currentPage + 1));
    }

    pageButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = parseInt(btn.dataset.page);
            changePage(page);
        });
    });
}

function changePage(page) {
    const filteredDiaries = getFilteredDiaries();
    const totalPages = Math.ceil(filteredDiaries.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;

    currentPage = page;
    renderDiaryList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showWriteSection() {
    writeSection.style.display = 'block';
    listSection.style.display = 'none';
    detailSection.style.display = 'none';
}

function showListSection() {
    writeSection.style.display = 'none';
    listSection.style.display = 'block';
    detailSection.style.display = 'none';
    resetForm();
    currentPage = 1;
    renderDiaryList();
}

function showDetailSection() {
    console.log('showDetailSection called');

    writeSection.style.display = 'none';
    listSection.style.display = 'none';
    detailSection.style.display = 'block';

    console.log('Sections visibility set');
}

function resetForm() {
    diaryTitle.value = '';
    diaryContent.value = '';
    uploadedImages = [];
    imagePreview.innerHTML = '';
    currentDiaryId = null;
    isEditMode = false;
    writeTitle.textContent = '새 일기 작성';
}

// Image Upload with compression
imageUpload.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);

    if (uploadedImages.length + files.length > 9) {
        alert('최대 9장까지만 업로드 가능합니다.');
        return;
    }

    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                // 최대 크기 설정 (800px)
                const maxSize = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxSize) {
                        height *= maxSize / width;
                        width = maxSize;
                    }
                } else {
                    if (height > maxSize) {
                        width *= maxSize / height;
                        height = maxSize;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);

                // 압축된 이미지를 저장 (품질 0.7)
                const compressedImage = canvas.toDataURL('image/jpeg', 0.7);
                uploadedImages.push(compressedImage);
                renderImagePreview();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    imageUpload.value = '';
});

function renderImagePreview() {
    imagePreview.innerHTML = uploadedImages.map((img, index) => `
        <div class="image-preview-item">
            <img src="${img}" alt="preview">
            <button class="image-remove-btn" onclick="removeImage(${index})">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    renderImagePreview();
}

// Save Diary
saveDiaryBtn.addEventListener('click', () => {
    console.log('Save button clicked');
    const title = diaryTitle.value.trim();
    const content = diaryContent.value.trim();
    console.log('Title:', title, 'Content:', content);

    if (!title) {
        alert('제목을 입력해주세요.');
        return;
    }

    if (!content) {
        alert('내용을 입력해주세요.');
        return;
    }

    if (isEditMode && currentDiaryId) {
        // 수정 모드
        console.log('Edit mode');
        const index = diaries.findIndex(d => d.id === currentDiaryId);
        if (index !== -1) {
            diaries[index] = {
                ...diaries[index],
                title,
                content,
                images: [...uploadedImages],
                updatedAt: new Date().toISOString()
            };
        }
    } else {
        // 새 일기 작성
        console.log('New diary mode');
        const newDiary = {
            id: Date.now(),
            title,
            content,
            images: [...uploadedImages],
            createdAt: new Date().toISOString()
        };
        diaries.unshift(newDiary);
        console.log('New diary added:', newDiary);
    }

    console.log('Saving diaries...');
    saveDiaries();
    renderDiaryList();
    showListSection();
    console.log('Save complete');
});

// View Diary
function viewDiary(id) {
    console.log('viewDiary called with id:', id);
    const diary = diaries.find(d => d.id === id);
    console.log('Found diary:', diary);

    if (!diary) {
        console.log('Diary not found!');
        return;
    }

    currentDiaryId = id;

    const detailTitleEl = document.getElementById('detailTitle');
    const detailDateEl = document.getElementById('detailDate');
    const detailContentEl = document.getElementById('detailContent');
    const detailImagesEl = document.getElementById('detailImages');

    console.log('Elements:', {
        detailTitleEl,
        detailDateEl,
        detailContentEl,
        detailImagesEl
    });

    detailTitleEl.textContent = diary.title;
    detailDateEl.textContent = new Date(diary.createdAt).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
    detailContentEl.textContent = diary.content;

    if (diary.images && diary.images.length > 0) {
        detailImagesEl.innerHTML = diary.images.map(img =>
            `<img src="${img}" class="detail-image" alt="diary image">`
        ).join('');
    } else {
        detailImagesEl.innerHTML = '';
    }

    console.log('Calling showDetailSection');
    showDetailSection();
}

// Edit Diary
editBtn.addEventListener('click', () => {
    const diary = diaries.find(d => d.id === currentDiaryId);
    if (!diary) return;

    isEditMode = true;
    writeTitle.textContent = '일기 수정';
    diaryTitle.value = diary.title;
    diaryContent.value = diary.content;
    uploadedImages = diary.images ? [...diary.images] : [];
    renderImagePreview();

    showWriteSection();
});

// Delete Diary
deleteBtn.addEventListener('click', () => {
    if (!confirm('정말 이 일기를 삭제하시겠습니까?')) return;

    diaries = diaries.filter(d => d.id !== currentDiaryId);
    saveDiaries();
    renderDiaryList();
    showListSection();
});

// Search Functions
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    currentPage = 1;
    renderDiaryList();

    // Show/hide clear button
    if (searchQuery.trim()) {
        clearSearchBtn.classList.add('visible');
    } else {
        clearSearchBtn.classList.remove('visible');
    }
});

clearSearchBtn.addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.classList.remove('visible');
    currentPage = 1;
    renderDiaryList();
});

// Event Listeners
newDiaryBtn.addEventListener('click', showWriteSection);
closeWriteBtn.addEventListener('click', showListSection);
cancelBtn.addEventListener('click', showListSection);
backBtn.addEventListener('click', showListSection);
