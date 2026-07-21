/**
 * GUÍA SPRING BOOT 3 — gamification.js
 * Sistema de puntos (XP), niveles y logros.
 */

const GAMIFICATION = {
    xp: parseInt(localStorage.getItem('spring_xp') || '0'),
    level: 1,
    badges: JSON.parse(localStorage.getItem('spring_badges') || '[]'),
    
    levels: [
        { name: "Novato", min: 0 },
        { name: "Aprendiz", min: 500 },
        { name: "Desarrollador", min: 1500 },
        { name: "Maestro Spring Boot", min: 4000 }
    ],

    init() {
        this.updateLevel();
        this.renderStats();
    },

    addXP(amount, reason) {
        this.xp += amount;
        localStorage.setItem('spring_xp', this.xp);
        this.updateLevel();
        this.renderStats();
        this.notifyXP(amount, reason);
    },

    updateLevel() {
        for (let i = this.levels.length - 1; i >= 0; i--) {
            if (this.xp >= this.levels[i].min) {
                this.level = i + 1;
                this.levelName = this.levels[i].name;
                break;
            }
        }
    },

    renderStats() {
        const xpEl = document.getElementById('user-xp');
        const levelEl = document.getElementById('user-level');
        const levelNameEl = document.getElementById('user-level-name');
        
        if (xpEl) xpEl.textContent = `${this.xp} XP`;
        if (levelEl) levelEl.textContent = `Nivel ${this.level}`;
        if (levelNameEl) levelNameEl.textContent = this.levelName;
        
        // Update circular progress or bar if exists
        const progressFill = document.getElementById('xp-progress-fill');
        if (progressFill) {
            const currentLevelMin = this.levels[this.level - 1].min;
            const nextLevelMin = this.levels[this.level] ? this.levels[this.level].min : this.xp;
            const range = nextLevelMin - currentLevelMin;
            const progress = range === 0 ? 100 : ((this.xp - currentLevelMin) / range) * 100;
            progressFill.style.width = `${Math.min(100, progress)}%`;
        }
    },

    notifyXP(amount, reason) {
        const toast = document.createElement('div');
        toast.className = 'xp-toast';
        toast.innerHTML = `
            <div class="xp-toast-icon">✨</div>
            <div class="xp-toast-content">
                <div class="xp-toast-amount">+${amount} XP</div>
                <div class="xp-toast-reason">${reason}</div>
            </div>
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }
};

window.GAMIFICATION = GAMIFICATION;
document.addEventListener('DOMContentLoaded', () => GAMIFICATION.init());
