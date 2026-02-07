const weddingDate = new Date("2026-07-24T15:00:00").getTime();

function updateCountdown() {
    const now = new Date().getTime();
    const distance = weddingDate - now;

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((distance / (1000 * 60)) % 60);
    const seconds = Math.floor((distance / 1000) % 60);

    renderDigits("days", days, 2); 
    renderDigits("hours", hours, 2);
    renderDigits("minutes", minutes, 2);
    renderDigits("seconds", seconds, 2);
}

function renderDigits(id, value, length) {
    const container = document.getElementById(id);
    if (!container) return;
    container.innerHTML = "";
    let valStr = String(value).padStart(length, "0");
    
    valStr.split("").forEach((num) => {
        const div = document.createElement("div");
        div.className = "digit";
        div.textContent = num;
        container.appendChild(div);
    });
}

setInterval(updateCountdown, 1000);
updateCountdown();

let current = 0;
const slides = document.querySelectorAll(".slide");
const counter = document.getElementById("counter");

function showSlide(index) {
    slides.forEach(s => s.classList.remove("active"));
    slides[index].classList.add("active");
    counter.innerText = (index + 1) + " / " + slides.length;
}

function nextSlide() {
    current = (current + 1) % slides.length;
    showSlide(current);
}

function prevSlide() {
    current = (current - 1 + slides.length) % slides.length;
    showSlide(current);
}

showSlide(0);

// ===== ФУНКЦИИ ДЛЯ ФОРМЫ =====

function openForm() {
    const form = document.getElementById('form-actual');
    const overlay = document.getElementById('formOverlay');
    
    if (form && overlay) {
        form.classList.remove('hidden-form');
        form.classList.add('popup-show');
        overlay.style.display = 'block';
        document.body.classList.add('no-scroll');
    }
}

function closeForm() {
    const form = document.getElementById('form-actual');
    const overlay = document.getElementById('formOverlay');
    
    if (form && overlay) {
        form.classList.remove('popup-show');
        form.classList.add('hidden-form');
        overlay.style.display = 'none';
        document.body.classList.remove('no-scroll');
    }
}

// ===== TELEGRAM БОТ =====

// Проверяем конфигурацию
if (typeof TELEGRAM_CONFIG !== 'undefined') {
    console.log('✅ Telegram конфигурация загружена');
} else {
    console.error('❌ Telegram конфигурация не загружена!');
    alert('Ошибка загрузки Telegram бота. Свяжитесь с нами напрямую.');
}

// Функция отправки данных в Telegram
async function sendToTelegram() {
    // Проверяем конфигурацию
    if (!TELEGRAM_CONFIG || !TELEGRAM_CONFIG.token || !TELEGRAM_CONFIG.chatId) {
        alert('❌ Ошибка настройки Telegram бота.');
        return;
    }

    // Получаем имя
    const name = document.getElementById('guestName').value;
    if (!name) {
        alert('⚠️ Введите имя');
        return;
    }

    // Получаем посещение
    const visitElements = document.getElementsByName('visit');
    let visit = '';
    for (let i = 0; i < visitElements.length; i++) {
        if (visitElements[i].checked) {
            visit = visitElements[i].value;
            break;
        }
    }

    // Получаем напитки
    const drinkElements = document.querySelectorAll('#form-actual input[type="checkbox"]');
    const selectedDrinks = [];
    drinkElements.forEach(drink => {
        if (drink.checked) {
            selectedDrinks.push(drink.value);
        }
    });

    // Создаем сообщение
    const message = `🎉 НОВЫЙ ОТВЕТ НА СВАДЬБУ 🎉

👤 Имя: ${name}
✅ Посещение: ${visit || 'Не указано'}
🥂 Напитки: ${selectedDrinks.length > 0 ? selectedDrinks.join(', ') : 'Не указано'}

Время: ${new Date().toLocaleString()}`;

    try {
        // Отправляем в Telegram
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_CONFIG.token}/sendMessage`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                chat_id: TELEGRAM_CONFIG.chatId,
                text: message
            })
        });

        const data = await response.json();
        if (data.ok) {
            alert('✅ Отправлено!');
            closeForm();
            document.querySelector('#form-actual').reset();
        } else {
            alert('❌ Ошибка: ' + (data.description || 'Неизвестная ошибка'));
        }
    } catch (error) {
        alert('❌ Ошибка сети');
    }
}

// ===== НАСТРОЙКА ОБРАБОТЧИКОВ =====

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, настраиваем обработчики...');
    
    // Закрытие формы при клике на оверлей
    const overlay = document.getElementById('formOverlay');
    if (overlay) {
        overlay.addEventListener('click', closeForm);
    }
    
    // Обработка кнопки отправки в Telegram
    const sendBtn = document.getElementById('sendToTelegram');
    if (sendBtn) {
        console.log('Кнопка отправки найдена');
        sendBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Нажата кнопка отправки');
            sendToTelegram();
        });
    } else {
        console.error('Кнопка отправки в Telegram не найдена!');
    }
    
    // Закрытие формы при нажатии Escape
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeForm();
        }
    });
    
    // Отключаем стандартную отправку формы
    const form = document.querySelector('#form-actual');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            sendToTelegram();
        });
    }
});