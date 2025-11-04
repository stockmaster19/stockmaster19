// learning-system.js - Sistema de Aprendizado e Adaptação
class LearningSystem {
    constructor(inventorySystem) {
        this.inventory = inventorySystem;
        this.userProfile = this.loadUserProfile();
        this.usagePatterns = this.loadUsagePatterns();
        this.recommendations = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startBehaviorTracking();
        this.generateInitialRecommendations();
    }

    setupEventListeners() {
        // Captura interações do usuário
        document.addEventListener('click', (e) => this.trackInteraction(e));
        document.addEventListener('input', (e) => this.trackInput(e));
        document.addEventListener('inventoryUpdated', () => this.analyzeUsagePatterns());
    }

    startBehaviorTracking() {
        // Rastreamento contínuo de comportamento
        setInterval(() => {
            this.analyzeUsagePatterns();
            this.updateUserProfile();
        }, 30000); // A cada 30 segundos
    }

    trackInteraction(event) {
        const element = event.target;
        const interaction = {
            type: 'click',
            element: element.tagName,
            id: element.id || element.className,
            timestamp: new Date(),
            context: this.getInteractionContext(element)
        };

        this.usagePatterns.interactions.push(interaction);
        this.saveUsagePatterns();
    }

    trackInput(event) {
        const element = event.target;
        if (element.tagName === 'INPUT' || element.tagName === 'SELECT') {
            const interaction = {
                type: 'input',
                element: element.tagName,
                id: element.id,
                value: element.value,
                timestamp: new Date(),
                context: this.getInteractionContext(element)
            };

            this.usagePatterns.interactions.push(interaction);
            this.saveUsagePatterns();
        }
    }

    getInteractionContext(element) {
        // Determina o contexto da interação
        if (element.closest('#productForm')) return 'product_creation';
        if (element.closest('.table-modern')) return 'product_management';
        if (element.closest('.card-premium')) return 'dashboard_interaction';
        if (element.closest('.navbar')) return 'navigation';
        return 'general';
    }

    analyzeUsagePatterns() {
        const patterns = this.usagePatterns;
        const recentInteractions = patterns.interactions.filter(i => 
            Date.now() - new Date(i.timestamp).getTime() < 24 * 60 * 60 * 1000 // Últimas 24h
        );

        // Análise de frequência de uso
        const usageFrequency = this.calculateUsageFrequency(recentInteractions);
        
        // Análise de funcionalidades preferidas
        const preferredFeatures = this.identifyPreferredFeatures(recentInteractions);
        
        // Análise de padrões de trabalho
        const workPatterns = this.identifyWorkPatterns(recentInteractions);

        this.userProfile.usageFrequency = usageFrequency;
        this.userProfile.preferredFeatures = preferredFeatures;
        this.userProfile.workPatterns = workPatterns;

        this.generatePersonalizedRecommendations();
        this.saveUserProfile();
    }

    calculateUsageFrequency(interactions) {
        const sessions = this.groupIntoSessions(interactions);
        return {
            dailySessions: sessions.length,
            avgSessionDuration: this.calculateAverageSessionDuration(sessions),
            mostActiveHours: this.identifyActiveHours(interactions)
        };
    }

    groupIntoSessions(interactions) {
        const sessions = [];
        let currentSession = [];
        const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutos

        interactions.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        interactions.forEach(interaction => {
            if (currentSession.length === 0) {
                currentSession.push(interaction);
            } else {
                const lastInteraction = currentSession[currentSession.length - 1];
                const timeDiff = new Date(interaction.timestamp) - new Date(lastInteraction.timestamp);
                
                if (timeDiff > SESSION_TIMEOUT) {
                    sessions.push([...currentSession]);
                    currentSession = [interaction];
                } else {
                    currentSession.push(interaction);
                }
            }
        });

        if (currentSession.length > 0) {
            sessions.push(currentSession);
        }

        return sessions;
    }

    calculateAverageSessionDuration(sessions) {
        if (sessions.length === 0) return 0;

        const totalDuration = sessions.reduce((sum, session) => {
            const start = new Date(session[0].timestamp);
            const end = new Date(session[session.length - 1].timestamp);
            return sum + (end - start);
        }, 0);

        return Math.round(totalDuration / sessions.length / 1000 / 60); // Em minutos
    }

    identifyActiveHours(interactions) {
        const hourCount = new Array(24).fill(0);
        
        interactions.forEach(interaction => {
            const hour = new Date(interaction.timestamp).getHours();
            hourCount[hour]++;
        });

        return hourCount
            .map((count, hour) => ({ hour, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(item => item.hour);
    }

    identifyPreferredFeatures(interactions) {
        const featureCount = {};
        
        interactions.forEach(interaction => {
            if (interaction.context) {
                featureCount[interaction.context] = (featureCount[interaction.context] || 0) + 1;
            }
        });

        return Object.entries(featureCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([feature]) => feature);
    }

    identifyWorkPatterns(interactions) {
        const patterns = {
            prefersQuickActions: interactions.some(i => i.context === 'product_creation' && i.type === 'click'),
            usesAdvancedFeatures: interactions.some(i => 
                i.context === 'product_management' && i.element === 'BUTTON'
            ),
            checksReportsFrequently: interactions.filter(i => 
                i.context === 'dashboard_interaction'
            ).length > 5
        };

        return patterns;
    }

    generateInitialRecommendations() {
        const initialRecommendations = [
            {
                id: 'welcome_tour',
                type: 'onboarding',
                title: 'Bem-vindo ao StockMaster Pro!',
                message: 'Faça um tour pelas funcionalidades principais',
                priority: 'high',
                action: () => this.startWelcomeTour(),
                dismissable: true
            },
            {
                id: 'first_product',
                type: 'action',
                title: 'Comece cadastrando seu primeiro produto',
                message: 'Adicione um produto para explorar todas as funcionalidades',
                priority: 'high',
                action: () => this.openAddProductModal(),
                dismissable: false
            }
        ];

        this.recommendations = initialRecommendations;
        this.showRecommendations();
    }

    generatePersonalizedRecommendations() {
        const profile = this.userProfile;
        const newRecommendations = [];

        // Recomendações baseadas em frequência de uso
        if (profile.usageFrequency.dailySessions < 1) {
            newRecommendations.push({
                id: 'increase_usage',
                type: 'improvement',
                title: 'Use o sistema regularmente',
                message: 'O uso consistente melhora a gestão do estoque',
                priority: 'medium',
                action: () => this.scheduleUsageReminder(),
                dismissable: true
            });
        }

        // Recomendações baseadas em funcionalidades não utilizadas
        const unusedFeatures = this.identifyUnusedFeatures();
        unusedFeatures.forEach(feature => {
            newRecommendations.push({
                id: `explore_${feature}`,
                type: 'discovery',
                title: `Explore ${this.getFeatureName(feature)}`,
                message: this.getFeatureDescription(feature),
                priority: 'low',
                action: () => this.showFeatureGuide(feature),
                dismissable: true
            });
        });

        // Recomendações baseadas em padrões de estoque
        const stockRecommendations = this.generateStockRecommendations();
        newRecommendations.push(...stockRecommendations);

        // Mesclar com recomendações existentes
        this.recommendations = [...this.recommendations, ...newRecommendations]
            .filter((rec, index, self) => 
                index === self.findIndex(r => r.id === rec.id)
            )
            .sort((a, b) => this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority));

        this.showRecommendations();
    }

    identifyUnusedFeatures() {
        const allFeatures = ['export', 'backup', 'themes', 'reports', 'insights', 'goals'];
        const usedFeatures = this.userProfile.preferredFeatures;
        
        return allFeatures.filter(feature => 
            !usedFeatures.some(used => used.includes(feature))
        );
    }

    getFeatureName(feature) {
        const names = {
            'export': 'Exportação de Dados',
            'backup': 'Sistema de Backup',
            'themes': 'Personalização de Temas',
            'reports': 'Relatórios Avançados',
            'insights': 'Insights de IA',
            'goals': 'Sistema de Metas'
        };
        return names[feature] || feature;
    }

    getFeatureDescription(feature) {
        const descriptions = {
            'export': 'Aprenda a exportar seus dados para análise externa',
            'backup': 'Proteja seus dados com o sistema de backup automático',
            'themes': 'Personalize a aparência do sistema com diferentes temas',
            'reports': 'Gere relatórios detalhados sobre seu estoque',
            'insights': 'Obtenha insights inteligentes sobre seus produtos',
            'goals': 'Defina e acompanhe metas para seu negócio'
        };
        return descriptions[feature] || `Explore a funcionalidade ${feature}`;
    }

    generateStockRecommendations() {
        if (!this.inventory || this.inventory.products.length === 0) {
            return [];
        }

        const recommendations = [];
        const products = this.inventory.products;

        // Verificar produtos em falta
        const outOfStock = products.filter(p => p.quantity === 0);
        if (outOfStock.length > 0) {
            recommendations.push({
                id: 'restock_urgent',
                type: 'action',
                title: 'Produtos em Falta',
                message: `${outOfStock.length} produtos precisam de reposição urgente`,
                priority: 'high',
                action: () => this.inventory.filterProducts('out'),
                dismissable: false
            });
        }

        // Verificar estoque baixo
        const lowStock = products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
        if (lowStock.length > 0) {
            recommendations.push({
                id: 'restock_soon',
                type: 'action',
                title: 'Estoque Baixo',
                message: `${lowStock.length} produtos com estoque abaixo do mínimo`,
                priority: 'medium',
                action: () => this.inventory.filterProducts('low'),
                dismissable: true
            });
        }

        return recommendations;
    }

    getPriorityValue(priority) {
        const values = { high: 3, medium: 2, low: 1 };
        return values[priority] || 1;
    }

    showRecommendations() {
        const container = document.getElementById('recommendationsContainer');
        if (!container) return;

        const highPriority = this.recommendations.filter(r => r.priority === 'high');
        const otherRecommendations = this.recommendations.filter(r => r.priority !== 'high');

        container.innerHTML = `
            <div class="recommendations-header">
                <h6><i class="bi bi-lightbulb"></i> Recomendações para Você</h6>
                <small>Personalizado baseado no seu uso</small>
            </div>

            <div class="recommendations-list">
                ${highPriority.map(rec => this.renderRecommendation(rec)).join('')}
                ${otherRecommendations.map(rec => this.renderRecommendation(rec)).join('')}
            </div>

            ${this.recommendations.length === 0 ? `
                <div class="no-recommendations">
                    <i class="bi bi-check-circle"></i>
                    <div>Você está usando todas as funcionalidades principais!</div>
                </div>
            ` : ''}
        `;
    }

    renderRecommendation(recommendation) {
        return `
            <div class="recommendation-item priority-${recommendation.priority}">
                <div class="recommendation-icon">
                    <i class="bi ${this.getRecommendationIcon(recommendation.type)}"></i>
                </div>
                <div class="recommendation-content">
                    <div class="recommendation-title">${recommendation.title}</div>
                    <div class="recommendation-message">${recommendation.message}</div>
                </div>
                <div class="recommendation-actions">
                    <button class="btn btn-sm btn-primary" onclick="learningSystem.executeRecommendation('${recommendation.id}')">
                        Agir
                    </button>
                    ${recommendation.dismissable ? `
                        <button class="btn btn-sm btn-outline-secondary" onclick="learningSystem.dismissRecommendation('${recommendation.id}')">
                            Ignorar
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    getRecommendationIcon(type) {
        const icons = {
            'onboarding': 'compass',
            'action': 'lightning',
            'improvement': 'graph-up',
            'discovery': 'star'
        };
        return icons[type] || 'lightbulb';
    }

    executeRecommendation(recommendationId) {
        const recommendation = this.recommendations.find(r => r.id === recommendationId);
        if (recommendation && recommendation.action) {
            recommendation.action();
        }
        this.dismissRecommendation(recommendationId);
    }

    dismissRecommendation(recommendationId) {
        this.recommendations = this.recommendations.filter(r => r.id !== recommendationId);
        this.showRecommendations();
    }

    // Métodos de ação
    startWelcomeTour() {
        this.showToast('Iniciando tour pelas funcionalidades...', 'info');
        // Implementar tour guiado
    }

    openAddProductModal() {
        const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
        modal.show();
    }

    scheduleUsageReminder() {
        // Agendar lembretes de uso
        this.showToast('Lembretes de uso ativados!', 'success');
    }

    showFeatureGuide(feature) {
        const guides = {
            'export': 'Para exportar dados, clique em "Dados" no menu e selecione "Exportar Dados"',
            'backup': 'O backup automático é feito a cada 50 operações. Você também pode criar backups manuais',
            'themes': 'Altere o tema clicando no ícone de paleta no menu principal',
            'reports': 'Acesse relatórios detalhados na seção "Relatórios" do dashboard',
            'insights': 'Os insights de IA são atualizados automaticamente com base nos seus dados',
            'goals': 'Defina metas na seção "Metas" e acompanhe seu progresso'
        };

        this.showToast(guides[feature] || `Guia para ${feature}`, 'info');
    }

    showToast(message, type) {
        if (window.inventory && window.inventory.showToast) {
            window.inventory.showToast(message, type);
        }
    }

    loadUserProfile() {
        const saved = localStorage.getItem('userProfile');
        return saved ? JSON.parse(saved) : {
            usageFrequency: { dailySessions: 0, avgSessionDuration: 0, mostActiveHours: [] },
            preferredFeatures: [],
            workPatterns: {},
            experienceLevel: 'beginner',
            lastActive: new Date()
        };
    }

    saveUserProfile() {
        localStorage.setItem('userProfile', JSON.stringify(this.userProfile));
    }

    loadUsagePatterns() {
        const saved = localStorage.getItem('usagePatterns');
        return saved ? JSON.parse(saved) : {
            interactions: [],
            sessions: [],
            featureUsage: {}
        };
    }

    saveUsagePatterns() {
        // Manter apenas as últimas 1000 interações para performance
        if (this.usagePatterns.interactions.length > 1000) {
            this.usagePatterns.interactions = this.usagePatterns.interactions.slice(-1000);
        }
        localStorage.setItem('usagePatterns', JSON.stringify(this.usagePatterns));
    }

    updateUserProfile() {
        // Atualizar nível de experiência baseado no uso
        const totalInteractions = this.usagePatterns.interactions.length;
        if (totalInteractions > 1000) {
            this.userProfile.experienceLevel = 'expert';
        } else if (totalInteractions > 100) {
            this.userProfile.experienceLevel = 'intermediate';
        } else {
            this.userProfile.experienceLevel = 'beginner';
        }

        this.userProfile.lastActive = new Date();
        this.saveUserProfile();
    }

    // Método para reset (apenas desenvolvimento)
    resetLearningData() {
        if (confirm('Resetar todos os dados de aprendizado?')) {
            localStorage.removeItem('userProfile');
            localStorage.removeItem('usagePatterns');
            this.userProfile = this.loadUserProfile();
            this.usagePatterns = this.loadUsagePatterns();
            this.generateInitialRecommendations();
        }
    }
}

// Inicializar sistema de aprendizado
let learningSystem;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.inventory) {
            learningSystem = new LearningSystem(window.inventory);
        }
    }, 5000);
});