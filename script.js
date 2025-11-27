// Элементы DOM
const openFormBtn = document.querySelector('.open-form-btn');
const popupOverlay = document.getElementById('popupOverlay');
const closeBtn = document.querySelector('.close-btn');
const feedbackForm = document.getElementById('feedbackForm');
const messageContainer = document.getElementById('messageContainer');
const submitBtn = document.getElementById('submitBtn');

// Поля формы
const formFields = ['fullName', 'email', 'phone', 'organization', 'message', 'privacyPolicy'];

// Открытие формы
openFormBtn.addEventListener('click', () => {
    popupOverlay.style.display = 'flex';
    history.pushState({ formOpen: true }, '', '#feedback-form');
    loadFormData();
});

// Закрытие формы
function closeForm() {
    popupOverlay.style.display = 'none';
    if (history.state && history.state.formOpen) {
        history.back();
    }
}

closeBtn.addEventListener('click', closeForm);
popupOverlay.addEventListener('click', (e) => {
    if (e.target === popupOverlay) {
        closeForm();
    }
});

// Обработка нажатия кнопки "Назад" в браузере
window.addEventListener('popstate', (e) => {
    if (popupOverlay.style.display === 'flex') {
        popupOverlay.style.display = 'none';
    }
});

// Сохранение данных формы в LocalStorage
function saveFormData() {
    const formData = {};
    formFields.forEach(field => {
        const element = document.getElementById(field);
        if (element.type === 'checkbox') {
            formData[field] = element.checked;
        } else {
            formData[field] = element.value;
        }
    });
    localStorage.setItem('feedbackFormData', JSON.stringify(formData));
}

// Загрузка данных формы из LocalStorage
function loadFormData() {
    const savedData = localStorage.getItem('feedbackFormData');
    if (savedData) {
        const formData = JSON.parse(savedData);
        formFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = formData[field] || false;
                } else {
                    element.value = formData[field] || '';
                }
            }
        });
    }
}

// Очистка данных формы
function clearFormData() {
    localStorage.removeItem('feedbackFormData');
    feedbackForm.reset();
}

// Автосохранение при изменении полей формы
formFields.forEach(field => {
    const element = document.getElementById(field);
    if (element) {
        element.addEventListener('input', saveFormData);
        if (element.type === 'checkbox') {
            element.addEventListener('change', saveFormData);
        }
    }
});

// Показать сообщение
function showMessage(text, type) {
    messageContainer.textContent = text;
    messageContainer.className = `message ${type}`;
    messageContainer.style.display = 'block';
    
    // Прокручиваем к сообщению, чтобы оно было видно
    messageContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Скрыть сообщение через 5 секунд
    setTimeout(() => {
        messageContainer.style.display = 'none';
    }, 5000);
}

// Отправка формы
feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Блокируем кнопку отправки
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    
    // Скрываем предыдущие сообщения
    messageContainer.style.display = 'none';
    
    try {
        // Собираем данные формы
        const formData = {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            organization: document.getElementById('organization').value,
            message: document.getElementById('message').value
        };
        
        // Отправляем данные на Formcarry
        const response = await fetch('https://formcarry.com/s/nzEWSwMJwGP', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // Сначала получаем текст ответа
        const responseText = await response.text();
        
        // Пытаемся распарсить как JSON
        let result;
        try {
            result = JSON.parse(responseText);
        } catch (e) {
            // Если не JSON, показываем текст ответа
            throw new Error(`Сервер вернул: ${responseText}`);
        }
        
        // Проверяем статус ответа
        if (response.status === 200 && result.code === 200) {
            showMessage('Сообщение успешно отправлено! Спасибо за обратную связь.', 'success');
            clearFormData();
        } else {
            showMessage('Ошибка: ' + (result.message || `Статус ${response.status}`), 'error');
        }
        
    } catch (error) {
        console.error('Ошибка отправки:', error);
        showMessage('Ошибка: ' + error.message, 'error');
    } finally {
        // Разблокируем кнопку отправки
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить';
    }
});