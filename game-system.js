// game-system.js - Sistema de Gamificação e Achievements
class GameSystem {
    constructor(inventorySystem) {
        this.inventory = inventorySystem;
        this.achievements = this.loadAchievements();
        this.userStats = this.loadUserStats();
        this.unlockedAchievements = new Set();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkInitialAchievements();
        this.startProgressTracking();
    }

    setupEventListeners() {
        // Monitora eventos do inventário
        document.addEventListener('productAdded', () => this.onProductAdded());
        document.addEventListener('productUpdated', () => this.onInventoryUpdate());
        document.addEventListener('exportCompleted', () => this.onExportCompleted());
    }

    loadAchievements() {
        return {
            // Conquistas de Quantidade
            "first_product": {
                id: "first_product",
                name: "Primeiros Passos",
                description: "Cadastre seu primeiro produto",
                icon: "🎯",
                points: 10,
                unlocked: false,
                check: () => this.inventory.products.length >= 1
            },
            "stock_master": {
                id: "stock_master",
                name: "Mestre do Estoque",
                description: "Cadastre 50 produtos no sistema",
                icon: "🏆",
                points: 100,
                unlocked: false,
                check: () => this.inventory.products.length >= 50
            },
            "inventory_pro": {
                id: "inventory_pro",
                name: "Profissional do Estoque",
                description: "Atinga R$ 10.000 em valor de estoque",
                icon: "💰",
                points: 150,
                unlocked: false,
                check: () => this.getTotalStockValue() >= 10000
            },

            // Conquistas de Eficiência
            "efficiency_guru": {
                id: "efficiency_guru",
                name: "Guru da Eficiência",
                description: "Mantenha 0 produtos em falta por 7 dias",
                icon: "⚡",
                points: 200,
                unlocked: false,
                check: () => this.userStats.daysWithoutStockout >= 7
            },
            "perfect_balance": {
                id: "perfect_balance",
                name: "Equilíbrio Perfeito",
                description: "Tenha 80% dos produtos com estoque ideal",
                icon: "⚖️",
                points: 120,
                unlocked: false,
                check: () => this.calculateEfficiency() >= 80
            },

            // Conquistas de Uso do Sistema
            "data_analyst": {
                id: "data_analyst",
                name: "Analista de Dados",
                description: "Exporte dados 10 vezes",
                icon: "📊",
                points: 80,
                unlocked: false,
                check: () => this.userStats.exportsCount >= 10
            },
            "theme_explorer": {
                id: "theme_explorer",
                name: "Explorador de Temas",
                description: "Use todos os temas disponíveis",
                icon: "🎨",
                points: 60,
                unlocked: false,
                check: () => this.userStats.usedThemes.size >= 4
            },
            "early_bird": {
                id: "early_bird",
                name: "Madrugador Digital",
                description: "Use o sistema entre 5h e 7h da manhã",
                icon: "🌅",
                points: 50,
                unlocked: false,
                check: () => this.checkEarlyBird()
            },

            // Conquistas de Habilidade
            "quick_hands": {
                id: "quick_hands",
                name: "Mãos Rápidas",
                description: "Adicione 5 produtos em menos de 2 minutos",
                icon: "⚡",
                points: 90,
                unlocked: false,
                check: () => this.userStats.quickAdds >= 5
            },
            "backup_pro": {
                id: "backup_pro",
                name: "Profissional de Backup",
                description: "Crie 5 backups diferentes",
                icon: "💾",
                points: 70,
                unlocked: false,
                check: () => this.userStats.backupsCreated >= 5
            }
        };
    }

    loadUserStats() {
        const saved = localStorage.getItem('userStats');
        const defaultStats = {
            productsAdded: 0,
            exportsCount: 0,
            backupsCreated: 0,
            daysWithoutStockout: 0,
            usedThemes: new Set(),
            quickAdds: 0,
            lastProductAddTime: null,
            sessionStartTime: new Date(),
            totalUsageTime: 0
        };

        if (saved) {
            const parsed = JSON.parse(saved);
            parsed.usedThemes = new Set(parsed.usedThemes);
            return { ...defaultStats, ...parsed };
        }

        return defaultStats;
    }

    saveUserStats() {
        const statsToSave = {
            ...this.userStats,
            usedThemes: Array.from(this.userStats.usedThemes)
        };
        localStorage.setItem('userStats', JSON.stringify(statsToSave));
    }

    startProgressTracking() {
        // Atualiza estatísticas a cada minuto
        setInterval(() => {
            this.updateUsageTime();
            this.checkStockoutStreak();
        }, 60000);

        // Verifica conquistas a cada 30 segundos
        setInterval(() => {
            this.checkAllAchievements();
        }, 30000);
    }

    updateUsageTime() {
        const now = new Date();
        const sessionTime = (now - this.userStats.sessionStartTime) / 1000 / 60; // minutos
        this.userStats.totalUsageTime += sessionTime;
        this.userStats.sessionStartTime = now;
        this.saveUserStats();
    }

    checkStockoutStreak() {
        const hasStockout = this.inventory.products.some(p => p.quantity === 0);
        
        if (!hasStockout) {
            this.userStats.daysWithoutStockout += 1 / (24 * 60); // Incrementa por minuto
        } else {
            this.userStats.daysWithoutStockout = 0;
        }
        
        this.saveUserStats();
    }

    checkEarlyBird() {
        const hour = new Date().getHours();
        return hour >= 5 && hour < 7;
    }

    calculateEfficiency() {
        const products = this.inventory.products;
        if (products.length === 0) return 0;

        const optimalProducts = products.filter(p => 
            p.quantity > p.minStock && p.quantity <= p.minStock * 3
        ).length;

        return Math.round((optimalProducts / products.length) * 100);
    }

    getTotalStockValue() {
        return this.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    }

    // Event Handlers
    onProductAdded() {
        this.userStats.productsAdded++;
        
        // Verifica conquista de mãos rápidas
        const now = new Date();
        if (this.userStats.lastProductAddTime) {
            const timeDiff = (now - this.userStats.lastProductAddTime) / 1000 / 60; // minutos
            if (timeDiff < 2) {
                this.userStats.quickAdds++;
            } else {
                this.userStats.quickAdds = 1;
            }
        } else {
            this.userStats.quickAdds = 1;
        }
        this.userStats.lastProductAddTime = now;

        this.saveUserStats();
        this.checkAllAchievements();
    }

    onInventoryUpdate() {
        this.checkAllAchievements();
    }

    onExportCompleted() {
        this.userStats.exportsCount++;
        this.saveUserStats();
        this.checkAllAchievements();
    }

    onThemeChanged(themeName) {
        this.userStats.usedThemes.add(themeName);
        this.saveUserStats();
        this.checkAllAchievements();
    }

    onBackupCreated() {
        this.userStats.backupsCreated++;
        this.saveUserStats();
        this.checkAllAchievements();
    }

    // Sistema de Verificação de Conquistas
    checkAllAchievements() {
        Object.values(this.achievements).forEach(achievement => {
            if (!achievement.unlocked && achievement.check()) {
                this.unlockAchievement(achievement);
            }
        });
    }

    checkInitialAchievements() {
        setTimeout(() => this.checkAllAchievements(), 1000);
    }

    unlockAchievement(achievement) {
        achievement.unlocked = true;
        this.unlockedAchievements.add(achievement.id);
        
        // Salvar estado das conquistas
        this.saveAchievementsState();
        
        // Mostrar notificação
        this.showAchievementNotification(achievement);
        
        // Atualizar interface
        this.updateAchievementsDisplay();
        
        // Disparar evento
        this.dispatchAchievementEvent(achievement);
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-popup">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-content">
                    <div class="achievement-title">Conquista Desbloqueada!</div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-description">${achievement.description}</div>
                    <div class="achievement-points">+${achievement.points} pontos</div>
                </div>
                <div class="achievement-confetti">🎉</div>
            </div>
        `;

        document.body.appendChild(notification);

        // Remover após animação
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 1000);
        }, 4000);

        // Efeito de confete
        this.createConfettiEffect();
    }

    createConfettiEffect() {
        const confettiCount = 50;
        const container = document.createElement('div');
        container.className = 'confetti-container';
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.cssText = `
                left: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 2}s;
                background: hsl(${Math.random() * 360}, 100%, 50%);
                transform: rotate(${Math.random() * 360}deg);
            `;
            container.appendChild(confetti);
        }

        document.body.appendChild(container);
        setTimeout(() => container.remove(), 3000);
    }

    updateAchievementsDisplay() {
        const container = document.getElementById('achievementsContainer');
        if (!container) return;

        const unlocked = Object.values(this.achievements).filter(a => a.unlocked);
        const locked = Object.values(this.achievements).filter(a => !a.unlocked);

        container.innerHTML = `
            <div class="achievements-header">
                <h6><i class="bi bi-trophy"></i> Conquistas</h6>
                <small>${unlocked.length}/${Object.keys(this.achievements).length} desbloqueadas</small>
            </div>
            
            <div class="achievements-grid">
                ${unlocked.map(achievement => this.renderAchievement(achievement)).join('')}
                ${locked.map(achievement => this.renderAchievement(achievement)).join('')}
            </div>
            
            <div class="achievements-stats">
                <div class="stat-item">
                    <strong>${this.getTotalPoints()}</strong>
                    <small>Pontos</small>
                </div>
                <div class="stat-item">
                    <strong>${this.getCompletionPercentage()}%</strong>
                    <small>Completo</small>
                </div>
                <div class="stat-item">
                    <strong>${Math.round(this.userStats.totalUsageTime)}</strong>
                    <small>Minutos</small>
                </div>
            </div>
        `;
    }

    renderAchievement(achievement) {
        return `
            <div class="achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-info">
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-description">${achievement.description}</div>
                    ${achievement.unlocked ? 
                        `<div class="achievement-points">+${achievement.points} pontos</div>` :
                        `<div class="achievement-progress">Em progresso...</div>`
                    }
                </div>
                ${achievement.unlocked ? 
                    '<div class="achievement-badge"><i class="bi bi-check"></i></div>' :
                    '<div class="achievement-locked"><i class="bi bi-lock"></i></div>'
                }
            </div>
        `;
    }

    getTotalPoints() {
        return Object.values(this.achievements)
            .filter(a => a.unlocked)
            .reduce((sum, a) => sum + a.points, 0);
    }

    getCompletionPercentage() {
        const unlocked = Object.values(this.achievements).filter(a => a.unlocked).length;
        const total = Object.keys(this.achievements).length;
        return Math.round((unlocked / total) * 100);
    }

    saveAchievementsState() {
        const state = {};
        Object.values(this.achievements).forEach(achievement => {
            state[achievement.id] = achievement.unlocked;
        });
        localStorage.setItem('achievementsState', JSON.stringify(state));
    }

    loadAchievementsState() {
        const saved = localStorage.getItem('achievementsState');
        if (saved) {
            const state = JSON.parse(saved);
            Object.values(this.achievements).forEach(achievement => {
                if (state[achievement.id]) {
                    achievement.unlocked = true;
                    this.unlockedAchievements.add(achievement.id);
                }
            });
        }
    }

    dispatchAchievementEvent(achievement) {
        const event = new CustomEvent('achievementUnlocked', {
            detail: { achievement }
        });
        document.dispatchEvent(event);
    }

    // Métodos públicos
    getAchievementsProgress() {
        return {
            unlocked: Object.values(this.achievements).filter(a => a.unlocked).length,
            total: Object.keys(this.achievements).length,
            points: this.getTotalPoints(),
            nextAchievement: this.getNextAchievement()
        };
    }

    getNextAchievement() {
        return Object.values(this.achievements)
            .find(a => !a.unlocked) || null;
    }

    // Reiniciar conquistas (para teste)
    resetAchievements() {
        if (confirm('Tem certeza que deseja reiniciar todas as conquistas?')) {
            Object.values(this.achievements).forEach(achievement => {
                achievement.unlocked = false;
            });
            this.unlockedAchievements.clear();
            this.userStats = this.loadUserStats();
            localStorage.removeItem('achievementsState');
            localStorage.removeItem('userStats');
            this.updateAchievementsDisplay();
        }
    }
}

// Inicializar sistema de gamificação
let gameSystem;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.inventory) {
            gameSystem = new GameSystem(window.inventory);
            
            // Integrar com sistema de temas
            if (window.themeManager) {
                document.addEventListener('themeChanged', (e) => {
                    gameSystem.onThemeChanged(e.detail.theme);
                });
            }
        }
    }, 2000);
});