// goals-system.js - Sistema de Metas e Objetivos
class GoalsSystem {
    constructor(inventorySystem) {
        this.inventory = inventorySystem;
        this.goals = this.loadGoals();
        this.completedGoals = new Set();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startGoalMonitoring();
        this.updateGoalsDisplay();
    }

    setupEventListeners() {
        document.addEventListener('inventoryUpdated', () => this.checkGoals());
        document.addEventListener('achievementUnlocked', () => this.checkGoals());
    }

    loadGoals() {
        const defaultGoals = {
            // Metas de Crescimento
            "growth_beginner": {
                id: "growth_beginner",
                name: "Primeiro Milhão",
                description: "Atingir R$ 1.000 em valor de estoque",
                target: 1000,
                current: 0,
                type: "stock_value",
                icon: "💰",
                reward: "🎯",
                completed: false
            },
            "growth_pro": {
                id: "growth_pro",
                name: "Negócio em Expansão",
                description: "Atingir R$ 5.000 em valor de estoque",
                target: 5000,
                current: 0,
                type: "stock_value",
                icon: "📈",
                reward: "🏆",
                completed: false
            },
            "growth_expert": {
                id: "growth_expert",
                name: "Empresário de Sucesso",
                description: "Atingir R$ 10.000 em valor de estoque",
                target: 10000,
                current: 0,
                type: "stock_value",
                icon: "💎",
                reward: "⭐",
                completed: false
            },

            // Metas de Eficiência
            "efficiency_starter": {
                id: "efficiency_starter",
                name: "Controle Total",
                description: "Ter 0 produtos em falta por 1 dia",
                target: 1,
                current: 0,
                type: "days_no_stockout",
                icon: "⚡",
                reward: "🔋",
                completed: false
            },
            "efficiency_advanced": {
                id: "efficiency_advanced",
                name: "Gestão Impecável",
                description: "Ter 0 produtos em falta por 7 dias",
                target: 7,
                current: 0,
                type: "days_no_stockout",
                icon: "🎯",
                reward: "💫",
                completed: false
            },

            // Metas de Produtividade
            "productivity_beginner": {
                id: "productivity_beginner",
                name: "Colecionador",
                description: "Cadastrar 10 produtos",
                target: 10,
                current: 0,
                type: "products_count",
                icon: "📦",
                reward: "🎁",
                completed: false
            },
            "productivity_expert": {
                id: "productivity_expert",
                name: "Curador Profissional",
                description: "Cadastrar 50 produtos",
                target: 50,
                current: 0,
                type: "products_count",
                icon: "🏪",
                reward: "👑",
                completed: false
            },

            // Metas de Uso do Sistema
            "system_master": {
                id: "system_master",
                name: "Mestre do Sistema",
                description: "Usar todas as funcionalidades principais",
                target: 5,
                current: 0,
                type: "features_used",
                icon: "🛠️",
                reward: "🚀",
                completed: false
            }
        };

        const saved = localStorage.getItem('goalsProgress');
        if (saved) {
            const savedGoals = JSON.parse(saved);
            Object.keys(defaultGoals).forEach(key => {
                if (savedGoals[key]) {
                    defaultGoals[key] = { ...defaultGoals[key], ...savedGoals[key] };
                }
            });
        }

        return defaultGoals;
    }

    startGoalMonitoring() {
        // Verifica metas a cada minuto
        setInterval(() => {
            this.updateGoalProgress();
            this.checkGoals();
        }, 60000);

        // Verificação inicial
        setTimeout(() => {
            this.updateGoalProgress();
            this.checkGoals();
        }, 2000);
    }

    updateGoalProgress() {
        const stockValue = this.calculateStockValue();
        const productsCount = this.inventory.products.length;
        const daysNoStockout = this.calculateDaysNoStockout();
        const featuresUsed = this.calculateFeaturesUsed();

        Object.values(this.goals).forEach(goal => {
            switch (goal.type) {
                case 'stock_value':
                    goal.current = stockValue;
                    break;
                case 'products_count':
                    goal.current = productsCount;
                    break;
                case 'days_no_stockout':
                    goal.current = daysNoStockout;
                    break;
                case 'features_used':
                    goal.current = featuresUsed;
                    break;
            }
        });

        this.saveGoalsProgress();
    }

    calculateStockValue() {
        return this.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    }

    calculateDaysNoStockout() {
        // Simulação - em sistema real viria de histórico
        const hasStockout = this.inventory.products.some(p => p.quantity === 0);
        return hasStockout ? 0 : 1; // Simplificado para demonstração
    }

    calculateFeaturesUsed() {
        let features = 0;
        if (this.inventory.products.length > 0) features++; // Cadastro
        if (localStorage.getItem('achievementsState')) features++; // Conquistas
        if (localStorage.getItem('selectedTheme')) features++; // Temas
        if (localStorage.getItem('inventoryBackups')) features++; // Backup
        return features;
    }

    checkGoals() {
        Object.values(this.goals).forEach(goal => {
            if (!goal.completed && goal.current >= goal.target) {
                this.completeGoal(goal);
            }
        });
    }

    completeGoal(goal) {
        goal.completed = true;
        this.completedGoals.add(goal.id);
        
        this.saveGoalsProgress();
        this.showGoalCompletion(goal);
        this.updateGoalsDisplay();
        
        // Disparar evento
        this.dispatchGoalCompletedEvent(goal);
    }

    showGoalCompletion(goal) {
        const celebration = document.createElement('div');
        celebration.className = 'goal-celebration';
        celebration.innerHTML = `
            <div class="goal-completion-popup">
                <div class="goal-reward">${goal.reward}</div>
                <div class="goal-content">
                    <div class="goal-title">Meta Concluída!</div>
                    <div class="goal-name">${goal.name}</div>
                    <div class="goal-description">${goal.description}</div>
                    <div class="goal-progress">100% concluído</div>
                </div>
                <div class="goal-confetti">🎉</div>
            </div>
        `;

        document.body.appendChild(celebration);

        // Efeitos especiais
        this.createGoalCelebrationEffects();

        setTimeout(() => {
            celebration.classList.add('fade-out');
            setTimeout(() => celebration.remove(), 1000);
        }, 5000);
    }

    createGoalCelebrationEffects() {
        // Fogos de artifício
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                this.createFirework();
            }, i * 100);
        }
    }

    createFirework() {
        const firework = document.createElement('div');
        firework.className = 'firework';
        firework.style.cssText = `
            left: ${20 + Math.random() * 60}%;
            animation-delay: ${Math.random() * 1}s;
        `;

        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            particle.style.cssText = `
                transform: rotate(${i * 30}deg);
                animation-delay: ${Math.random() * 0.5}s;
            `;
            firework.appendChild(particle);
        }

        document.body.appendChild(firework);
        setTimeout(() => firework.remove(), 2000);
    }

    updateGoalsDisplay() {
        const container = document.getElementById('goalsContainer');
        if (!container) return;

        const completed = Object.values(this.goals).filter(g => g.completed);
        const inProgress = Object.values(this.goals).filter(g => !g.completed);

        container.innerHTML = `
            <div class="goals-header">
                <h6><i class="bi bi-bullseye"></i> Metas e Objetivos</h6>
                <small>${completed.length}/${Object.keys(this.goals).length} concluídas</small>
            </div>

            <div class="goals-stats">
                <div class="goal-stat">
                    <div class="stat-value">${this.getTotalCompletion()}%</div>
                    <div class="stat-label">Progresso Total</div>
                </div>
                <div class="goal-stat">
                    <div class="stat-value">${completed.length}</div>
                    <div class="stat-label">Metas Concluídas</div>
                </div>
                <div class="goal-stat">
                    <div class="stat-value">${inProgress.length}</div>
                    <div class="stat-label">Em Andamento</div>
                </div>
            </div>

            <div class="goals-list">
                ${completed.map(goal => this.renderGoal(goal)).join('')}
                ${inProgress.map(goal => this.renderGoal(goal)).join('')}
            </div>

            <div class="goals-motivation">
                ${this.getMotivationalMessage()}
            </div>
        `;
    }

    renderGoal(goal) {
        const progress = Math.min(100, (goal.current / goal.target) * 100);
        
        return `
            <div class="goal-item ${goal.completed ? 'completed' : ''}">
                <div class="goal-icon">${goal.icon}</div>
                <div class="goal-info">
                    <div class="goal-name">${goal.name}</div>
                    <div class="goal-description">${goal.description}</div>
                    <div class="goal-progress-bar">
                        <div class="progress">
                            <div class="progress-bar" style="width: ${progress}%"></div>
                        </div>
                        <div class="goal-progress-text">
                            ${goal.completed ? 'Concluído!' : `${Math.round(progress)}%`}
                        </div>
                    </div>
                </div>
                <div class="goal-reward">${goal.reward}</div>
            </div>
        `;
    }

    getTotalCompletion() {
        const completed = Object.values(this.goals).filter(g => g.completed).length;
        const total = Object.keys(this.goals).length;
        return Math.round((completed / total) * 100);
    }

    getMotivationalMessage() {
        const progress = this.getTotalCompletion();
        
        if (progress === 100) {
            return "🎉 Incrível! Você completou todas as metas!";
        } else if (progress >= 75) {
            return "🚀 Você está quase lá! Continue assim!";
        } else if (progress >= 50) {
            return "💪 Metade do caminho percorrido! Mantenha o foco!";
        } else if (progress >= 25) {
            return "🔥 Bom progresso! Cada meta conta!";
        } else {
            return "🌟 Comece sua jornada! Pequenos passos levam longe!";
        }
    }

    saveGoalsProgress() {
        localStorage.setItem('goalsProgress', JSON.stringify(this.goals));
    }

    dispatchGoalCompletedEvent(goal) {
        const event = new CustomEvent('goalCompleted', {
            detail: { goal }
        });
        document.dispatchEvent(event);
    }

    // Métodos públicos para integração
    getGoalsProgress() {
        return {
            completed: Object.values(this.goals).filter(g => g.completed).length,
            total: Object.keys(this.goals).length,
            completionRate: this.getTotalCompletion(),
            nextGoal: this.getNextGoal()
        };
    }

    getNextGoal() {
        return Object.values(this.goals)
            .find(g => !g.completed) || null;
    }

    addCustomGoal(goalData) {
        const goalId = 'custom_' + Date.now();
        this.goals[goalId] = {
            id: goalId,
            ...goalData,
            completed: false
        };
        this.saveGoalsProgress();
        this.updateGoalsDisplay();
    }
}

// Inicializar sistema de metas
let goalsSystem;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.inventory) {
            goalsSystem = new GoalsSystem(window.inventory);
        }
    }, 2000);
});