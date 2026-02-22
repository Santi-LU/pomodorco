// Изолированная логика плеера
class MusicPlayer {
  constructor() {
    this.audio = document.getElementById('bg-audio');
    this.toggleBtn = document.getElementById('toggle-music');
    this.volumeControl = document.getElementById('volume-control');
    
    this.init();
  }
  
  init() {
    // Восстанавливаем состояние
    const savedVolume = localStorage.getItem('musicVolume');
    if (savedVolume) {
      this.audio.volume = savedVolume / 100;
      this.volumeControl.value = savedVolume;
    }
    
    // Обработчики событий
    this.toggleBtn.addEventListener('click', () => this.toggle());
    this.volumeControl.addEventListener('input', (e) => {
      this.audio.volume = e.target.value / 100;
      localStorage.setItem('musicVolume', e.target.value);
    });
    
    // Жест пользователя для первого запуска
    document.addEventListener('click', () => {
      if (this.audio.paused) {
        this.audio.play().catch(() => {});
      }
    }, { once: true });
  }
  
  toggle() {
    if (this.audio.paused) {
      this.audio.play();
      this.toggleBtn.classList.add('playing');
    } else {
      this.audio.pause();
      this.toggleBtn.classList.remove('playing');
    }
  }
}

// Инициализация при загрузке
window.addEventListener('DOMContentLoaded', () => {
  window.musicPlayer = new MusicPlayer();
});