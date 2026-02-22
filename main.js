class PomodoroTimer {
    constructor() {
        // Настройки по умолчанию
        this.workTime = 25; // минуты
        this.breakTime = 5; // минуты
        
        // Состояние таймера
        this.timeLeft = 0; // секунды
        this.isRunning = false;
        this.isWorkPhase = true;
        this.timerInterval = null;
        
        // Для точного учета времени работы
        this.workSessionStartSeconds = null;
        
        // Статистика
        this.completedCount = 0;
        this.totalWorkTime = 0; // минуты
        
        // Элементы DOM
        this.elements = {
            timer: document.getElementById('timer'),
            phase: document.getElementById('phase'),
            completedCount: document.getElementById('completedCount'),
            totalWorkTime: document.getElementById('totalWorkTime'),
            startBtn: document.getElementById('startBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            resetBtn: document.getElementById('resetBtn')
        };
        
        this.init();
    }
    
    init() {
        console.log('🚀 Инициализация таймера Pomodoro');
        
        // Изначально показываем 00:00
        this.elements.timer.textContent = '00:00';
        this.elements.phase.textContent = 'Выберите время работы';
        
        // Загружаем сохраненные настройки (без выделения кнопок)
        this.loadSettings();
        
        // Настраиваем обработчики событий
        this.setupEventListeners();
        
        // Обновляем статистику
        this.updateStats();
        this.updateButtons();
        
        console.log('✅ Таймер готов');
    }
    
    loadSettings() {
        // Загружаем из localStorage
        const savedWork = localStorage.getItem('pomodoro_workTime');
        const savedBreak = localStorage.getItem('pomodoro_breakTime');
        const savedStats = localStorage.getItem('pomodoro_stats');
        
        if (savedWork) {
            this.workTime = parseInt(savedWork);
            console.log('📁 Загружено время работы:', this.workTime, 'мин');
        }
        
        if (savedBreak) {
            this.breakTime = parseInt(savedBreak);
            console.log('📁 Загружено время перерыва:', this.breakTime, 'мин');
        }
        
        if (savedStats) {
            try {
                const stats = JSON.parse(savedStats);
                this.completedCount = stats.completedCount || 0;
                this.totalWorkTime = stats.totalWorkTime || 0;
                console.log('📊 Загружена статистика:', stats);
            } catch (e) {
                console.log('❌ Ошибка загрузки статистики');
            }
        }
        
        // Кнопки НЕ выделяем при загрузке
    }
    
    setupEventListeners() {
        console.log('🔧 Настройка обработчиков событий...');
        
        // Обработчики для кнопок выбора времени
        document.querySelectorAll('.option-btn[data-type="work"]').forEach(btn => {
            btn.addEventListener('click', (event) => {
                this.selectTime('work', parseInt(btn.dataset.value), event);
            });
        });
        
        document.querySelectorAll('.option-btn[data-type="break"]').forEach(btn => {
            btn.addEventListener('click', (event) => {
                this.selectTime('break', parseInt(btn.dataset.value), event);
            });
        });
        
        // Кнопки управления таймером
        this.elements.startBtn.addEventListener('click', () => this.startTimer());
        this.elements.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.elements.resetBtn.addEventListener('click', () => this.resetTimer());
        
        console.log('✅ Обработчики настроены');
    }
    
    selectTime(type, minutes, event) {
        console.log(`🖱️ Выбрано: ${type} = ${minutes} мин`);
        
        // Если таймер запущен - не позволяем менять настройки
        if (this.isRunning) {
            console.log('⏸️ Таймер запущен, настройки нельзя изменить');
            return;
        }
        
        const clickedBtn = event.target;
        const isSelected = clickedBtn.classList.contains('selected');
        
        // Убираем выделение со всех кнопок этого типа
        document.querySelectorAll(`[data-type="${type}"]`).forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Если снимаем выделение
        if (isSelected) {
            // Сбрасываем значение на значение по умолчанию
            if (type === 'work') {
                this.workTime = 25;
                localStorage.removeItem('pomodoro_workTime');
            } else {
                this.breakTime = 5;
                localStorage.removeItem('pomodoro_breakTime');
            }
            
            // Если это текущая фаза ИЛИ таймер пустой - сбрасываем таймер
            if ((type === 'work' && this.isWorkPhase) || 
                (type === 'break' && !this.isWorkPhase) ||
                this.timeLeft === 0) {
                this.timeLeft = 0;
                this.updateDisplay();
            }
        } 
        // Если устанавливаем новое значение
        else {
            // Выделяем нажатую кнопку
            clickedBtn.classList.add('selected');
            
            // Сохраняем значение
            if (type === 'work') {
                this.workTime = minutes;
                localStorage.setItem('pomodoro_workTime', minutes);
            } else {
                this.breakTime = minutes;
                localStorage.setItem('pomodoro_breakTime', minutes);
            }
            
            // Обновляем таймер если:
            // 1. Это текущая фаза
            // 2. ИЛИ таймер пустой (00:00)
            const shouldUpdateTimer = 
                (type === 'work' && this.isWorkPhase) ||
                (type === 'break' && !this.isWorkPhase) ||
                this.timeLeft === 0;
            
            if (shouldUpdateTimer) {
                this.timeLeft = minutes * 60;
                this.updateDisplay();
            }
        }
        
        console.log(`📊 Работа: ${this.workTime} мин, Перерыв: ${this.breakTime} мин`);
    }
    
    startTimer() {
        if (this.isRunning) return;
        
        // Проверяем, что время установлено для текущей фазы
        if (this.timeLeft === 0) {
            const timeToSet = this.isWorkPhase ? this.workTime : this.breakTime;
            this.timeLeft = timeToSet * 60;
            this.updateDisplay();
        }
        
        console.log('▶️ Запуск таймера...');
        
        // Запоминаем время начала работы (только для фазы работы!)
        if (this.isWorkPhase) {
            this.workSessionStartSeconds = this.timeLeft;
            console.log(`⏱️ Начало работы. Всего времени: ${this.workTime} мин`);
        }
        
        this.isRunning = true;
        this.updateButtons();
        
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            
            if (this.timeLeft <= 0) {
                this.switchPhase();
                return;
            }
            
            this.updateDisplay();
        }, 1000);
    }
    
    pauseTimer() {
        if (!this.isRunning) return;
        
        console.log('⏸️ Пауза');
        this.isRunning = false;
        clearInterval(this.timerInterval);
        this.updateButtons();
    }
    
    resetTimer() {
        console.log('🔄 Сброс');
        this.pauseTimer();
        
        // При сбросе ВО ВРЕМЯ РАБОТЫ - сбрасываем отслеживание времени
        if (this.isWorkPhase) {
            this.workSessionStartSeconds = null;
            console.log('⏱️ Сброс во время работы ');
        }
        
        // Сбрасываем на выбранное время текущей фазы
        this.timeLeft = this.isWorkPhase ? this.workTime * 60 : this.breakTime * 60;
        this.updateDisplay();
    }
    
    switchPhase() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        
        if (this.isWorkPhase) {
            // Завершилась работа
            this.completedCount++;
            
            // Добавляем ВЫПОЛНЕННОЕ время работы в статистику
            if (this.workSessionStartSeconds !== null) {
                const workSecondsCompleted = this.workSessionStartSeconds;
                const workMinutesCompleted = workSecondsCompleted / 60;
                
                this.totalWorkTime += workMinutesCompleted;
                console.log(`✅ Добавлено в статистику: ${workMinutesCompleted} мин работы`);
            }
            
            this.workSessionStartSeconds = null;
            this.isWorkPhase = false;
            this.timeLeft = this.breakTime * 60;
            
            console.log('✅ Работа завершена');
            
            setTimeout(() => {
                if (confirm('⏰ Время работы окончено! Начать перерыв?')) {
                    this.startTimer();
                }
            }, 100);
        } else {
            // Завершился перерыв - НИЧЕГО не добавляем к totalWorkTime!
            this.isWorkPhase = true;
            this.timeLeft = this.workTime * 60;
            
            console.log('☕ Перерыв завершен (время перерыва НЕ учитывается в статистике)');
            
            setTimeout(() => {
                if (confirm('☕ Перерыв окончен! Начать работу?')) {
                    this.startTimer();
                }
            }, 100);
        }
        
        this.updateStats();
        this.saveStats();
        this.updateDisplay();
        this.updateButtons();
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        
        // Обновляем цифры таймера
        this.elements.timer.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Обновляем текст фазы
        if (this.timeLeft > 0) {
            this.elements.phase.textContent = this.isWorkPhase 
                ? `⏳ Работа (${this.workTime} мин)` 
                : `☕ Перерыв (${this.breakTime} мин)`;
        } else {
            this.elements.phase.textContent = this.isWorkPhase 
                ? 'Выберите время работы' 
                : 'Выберите время перерыва';
        }
        
        // Меняем цвет при малом времени
        if (this.timeLeft === 0) {
            this.elements.timer.style.color = '#666';
        } else if (this.timeLeft < 60) {
            this.elements.timer.style.color = '#f44336'; // красный
        } else if (this.timeLeft < 300) {
            this.elements.timer.style.color = '#FF9800'; // оранжевый
        } else {
            this.elements.timer.style.color = '#333';
        }
    }
    
    updateButtons() {
        // Кнопки управления таймером
        this.elements.startBtn.disabled = this.isRunning;
        this.elements.pauseBtn.disabled = !this.isRunning;
        
        // Кнопки выбора времени (блокируем при запущенном таймере)
        const optionButtons = document.querySelectorAll('.option-btn');
        optionButtons.forEach(btn => {
            if (this.isRunning) {
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
                btn.disabled = true;
            } else {
                btn.style.opacity = '1';
                btn.style.cursor = 'pointer';
                btn.disabled = false;
            }
        });
    }
    
    updateStats() {
        this.elements.completedCount.textContent = this.completedCount;
        
        // Показываем целое число, если нет дробной части
        if (this.totalWorkTime % 1 === 0) {
            this.elements.totalWorkTime.textContent = `${this.totalWorkTime} мин`;
        } else {
            this.elements.totalWorkTime.textContent = `${this.totalWorkTime.toFixed(1)} мин`;
        }
    }
    
    saveStats() {
        const stats = {
            completedCount: this.completedCount,
            totalWorkTime: this.totalWorkTime
        };
        localStorage.setItem('pomodoro_stats', JSON.stringify(stats));
    }
    
    playNotificationSound() {
        // Звук отключен по запросу пользователя
        return;
    }
}

// Запускаем таймер когда страница полностью загружена
window.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM загружен');
    window.pomodoroTimer = new PomodoroTimer();
});