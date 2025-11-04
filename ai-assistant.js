// ai-assistant.js - Sistema de Inteligência Artificial Avançado
class AIAssistant {
    constructor(inventorySystem) {
        this.inventory = inventorySystem;
        this.patterns = this.loadPatterns();
        this.insightsHistory = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startContinuousAnalysis();
    }

    setupEventListeners() {
        document.addEventListener('inventoryUpdated', () => {
            this.generateRealTimeInsights();
        });
    }

    startContinuousAnalysis() {
        // Análise contínua em background
        setInterval(() => {
            this.analyzeStockPatterns();
            this.predictFutureTrends();
        }, 30000); // A cada 30 segundos
    }

    analyzeStockPatterns() {
        const analysis = {
            trendingProducts: this.getTrendingProducts(),
            restockOpportunities: this.findRestockOpportunities(),
            businessInsights: this.generateBusinessInsights(),
            personalizedRecommendations: this.getPersonalizedRecommendations(),
            riskAlerts: this.identifyRisks(),
            optimizationSuggestions: this.getOptimizationSuggestions()
        };

        this.insightsHistory.push({
            timestamp: new Date(),
            analysis: analysis
        });

        this.displayAIInsights(analysis);
        return analysis;
    }

    getTrendingProducts() {
        // Simula análise de tendências baseada em histórico
        const products = this.inventory.products;
        
        return products
            .map(product => {
                // Simula taxa de crescimento (em um sistema real viria de dados históricos)
                const growthRate = 0.1 + Math.random() * 0.3; // 10% a 40%
                return {
                    ...product,
                    growthRate: growthRate,
                    trend: growthRate > 0.2 ? '🚀 Alta' : growthRate > 0.1 ? '📈 Estável' : '📉 Baixa'
                };
            })
            .filter(p => p.growthRate > 0.15)
            .sort((a, b) => b.growthRate - a.growthRate)
            .slice(0, 5);
    }

    findRestockOpportunities() {
        const opportunities = [];
        const products = this.inventory.products;

        products.forEach(product => {
            const demandPrediction = this.predictDemand(product);
            const currentStock = product.quantity;
            const daysOfSupply = currentStock / (demandPrediction / 30); // Dias de estoque

            if (daysOfSupply < 7) {
                opportunities.push({
                    product: product.name,
                    currentStock: currentStock,
                    predictedDemand: Math.round(demandPrediction),
                    urgency: daysOfSupply < 3 ? 'ALTA' : 'MÉDIA',
                    suggestedOrder: Math.max(0, demandPrediction - currentStock),
                    reason: this.getRestockReason(daysOfSupply)
                });
            }
        });

        return opportunities.sort((a, b) => a.daysOfSupply - b.daysOfSupply);
    }

    predictDemand(product) {
        // Algoritmo simples de previsão (em sistema real usaria ML)
        const baseDemand = product.minStock * 2;
        const seasonalFactor = this.getSeasonalFactor();
        const trendFactor = 1 + (Math.random() * 0.2 - 0.1); // ±10%
        
        return Math.round(baseDemand * seasonalFactor * trendFactor);
    }

    getSeasonalFactor() {
        const month = new Date().getMonth();
        // Fatores sazonais simulados
        const factors = [0.8, 0.9, 1.0, 1.1, 1.3, 1.5, 1.4, 1.2, 1.1, 1.0, 0.9, 0.8];
        return factors[month];
    }

    generateBusinessInsights() {
        const products = this.inventory.products;
        const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const lowStockCount = products.filter(p => p.quantity <= p.minStock && p.quantity > 0).length;
        const outOfStockCount = products.filter(p => p.quantity === 0).length;

        const insights = [];

        if (totalValue > 10000) {
            insights.push({
                type: 'success',
                icon: '💰',
                title: 'Patrimônio Sólido',
                message: `Seu estoque vale R$ ${totalValue.toLocaleString()} - Excelente gestão!`
            });
        }

        if (outOfStockCount > 0) {
            insights.push({
                type: 'danger',
                icon: '⚡',
                title: 'Oportunidade Perdida',
                message: `${outOfStockCount} produtos em falta podem estar custando vendas`
            });
        }

        if (lowStockCount > products.length * 0.3) {
            insights.push({
                type: 'warning',
                icon: '📊',
                title: 'Estoque Ajustado',
                message: 'Muitos produtos com estoque baixo - Considere revisar níveis mínimos'
            });
        }

        // Insight de eficiência
        const efficiency = this.calculateEfficiency();
        insights.push({
            type: 'info',
            icon: '🎯',
            title: 'Eficiência do Estoque',
            message: `Sua eficiência está em ${efficiency}% - ${this.getEfficiencyFeedback(efficiency)}`
        });

        return insights;
    }

    calculateEfficiency() {
        const products = this.inventory.products;
        if (products.length === 0) return 0;

        const optimalProducts = products.filter(p => 
            p.quantity > p.minStock && p.quantity <= p.minStock * 3
        ).length;

        return Math.round((optimalProducts / products.length) * 100);
    }

    getEfficiencyFeedback(efficiency) {
        if (efficiency >= 80) return 'Excelente trabalho!';
        if (efficiency >= 60) return 'Bom, mas pode melhorar';
        return 'Há espaço para otimizações';
    }

    getPersonalizedRecommendations() {
        const recommendations = [];
        const products = this.inventory.products;

        // Recomendação baseada no valor do estoque
        const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        if (totalValue > 5000) {
            recommendations.push({
                icon: '📈',
                action: 'Diversificar',
                description: 'Considere adicionar novas categorias de produtos',
                priority: 'medium'
            });
        }

        // Recomendação baseada em produtos parados
        const slowMoving = products.filter(p => p.quantity > p.minStock * 5);
        if (slowMoving.length > 0) {
            recommendations.push({
                icon: '🎯',
                action: 'Otimizar',
                description: `${slowMoving.length} produtos com excesso de estoque`,
                priority: 'high'
            });
        }

        // Recomendação sazonal
        const seasonalAdvice = this.getSeasonalAdvice();
        recommendations.push(seasonalAdvice);

        return recommendations.sort((a, b) => {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }

    getSeasonalAdvice() {
        const month = new Date().getMonth();
        const seasonalTips = {
            11: { icon: '🎄', action: 'Natal', description: 'Estoque produtos sazonais para as festas', priority: 'high' },
            0: { icon: '🎆', action: 'Ano Novo', description: 'Prepare-se para as resoluções de compra', priority: 'medium' },
            5: { icon: '☀️', action: 'Verão', description: 'Aumente estoque de produtos de verão', priority: 'medium' }
        };

        return seasonalTips[month] || { 
            icon: '📅', 
            action: 'Manutenção', 
            description: 'Mantenha o estoque equilibrado', 
            priority: 'low' 
        };
    }

    identifyRisks() {
        const risks = [];
        const products = this.inventory.products;

        // Risco de ruptura
        const criticalProducts = products.filter(p => p.quantity === 0);
        if (criticalProducts.length > 0) {
            risks.push({
                type: 'critical',
                icon: '🚨',
                title: 'Ruptura de Estoque',
                message: `${criticalProducts.length} produtos estão em falta`,
                products: criticalProducts.map(p => p.name)
            });
        }

        // Risco de excesso
        const overstockProducts = products.filter(p => p.quantity > p.minStock * 10);
        if (overstockProducts.length > 0) {
            risks.push({
                type: 'warning',
                icon: '📦',
                title: 'Excesso de Estoque',
                message: `${overstockProducts.length} produtos com estoque muito alto`,
                products: overstockProducts.map(p => p.name)
            });
        }

        return risks;
    }

    getOptimizationSuggestions() {
        return [
            {
                area: 'Custos',
                suggestion: 'Negociar com fornecedores para produtos de alto giro',
                impact: 'high',
                effort: 'medium'
            },
            {
                area: 'Espaço',
                suggestion: 'Reorganizar layout para produtos mais vendidos',
                impact: 'medium',
                effort: 'low'
            },
            {
                area: 'Vendas',
                suggestion: 'Criar promoções para produtos com excesso de estoque',
                impact: 'high',
                effort: 'low'
            }
        ];
    }

    displayAIInsights(analysis) {
        const container = document.getElementById('aiInsights');
        if (!container) return;

        let html = `
            <div class="ai-insights-header">
                <h6><i class="bi bi-robot"></i> Assistente IA - Insights em Tempo Real</h6>
                <small class="text-muted">Atualizado agora</small>
            </div>
        `;

        // Tendências
        if (analysis.trendingProducts.length > 0) {
            html += `
                <div class="ai-section">
                    <h6><i class="bi bi-graph-up"></i> Produtos em Tendência</h6>
                    ${analysis.trendingProducts.map(product => `
                        <div class="ai-trend-item">
                            <span class="trend-indicator ${product.growthRate > 0.25 ? 'high' : 'medium'}">
                                ${product.trend}
                            </span>
                            <strong>${product.name}</strong>
                            <small>Crescimento: ${Math.round(product.growthRate * 100)}%</small>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Oportunidades
        if (analysis.restockOpportunities.length > 0) {
            html += `
                <div class="ai-section">
                    <h6><i class="bi bi-lightning"></i> Oportunidades de Reposição</h6>
                    ${analysis.restockOpportunities.map(opp => `
                        <div class="ai-opportunity-item ${opp.urgency.toLowerCase()}">
                            <div class="d-flex justify-content-between">
                                <strong>${opp.product}</strong>
                                <span class="badge bg-${opp.urgency === 'ALTA' ? 'danger' : 'warning'}">
                                    ${opp.urgency}
                                </span>
                            </div>
                            <small>Estoque: ${opp.currentStock} | Sugerido: +${opp.suggestedOrder}</small>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Insights de negócio
        html += `
            <div class="ai-section">
                <h6><i class="bi bi-bullseye"></i> Insights do Negócio</h6>
                ${analysis.businessInsights.map(insight => `
                    <div class="ai-insight-item alert alert-${insight.type}">
                        <i class="bi ${this.getInsightIcon(insight.type)}"></i>
                        <div>
                            <strong>${insight.title}</strong>
                            <div>${insight.message}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // Recomendações
        html += `
            <div class="ai-section">
                <h6><i class="bi bi-star"></i> Recomendações Personalizadas</h6>
                ${analysis.personalizedRecommendations.map(rec => `
                    <div class="ai-recommendation-item priority-${rec.priority}">
                        <span class="recommendation-icon">${rec.icon}</span>
                        <div>
                            <strong>${rec.action}</strong>
                            <div class="text-muted">${rec.description}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        container.innerHTML = html;
    }

    getInsightIcon(type) {
        const icons = {
            'success': 'check-circle',
            'danger': 'exclamation-triangle',
            'warning': 'info-circle',
            'info': 'lightbulb'
        };
        return icons[type] || 'info-circle';
    }

    loadPatterns() {
        return JSON.parse(localStorage.getItem('aiPatterns')) || {};
    }

    savePatterns() {
        localStorage.setItem('aiPatterns', JSON.stringify(this.patterns));
    }

    // Método para interação do usuário com a IA
    askQuestion(question) {
        // Em um sistema real, isso se conectaria a uma API de IA
        const responses = {
            'como melhorar': 'Analisando seus dados, sugiro focar na reposição de produtos em falta e na otimização de estoque excessivo.',
            'previsão': 'Baseado nos padrões atuais, prevejo aumento de demanda nos próximos 30 dias. Considere aumentar estoque em 15%.',
            'riscos': 'Identifiquei riscos de ruptura em alguns produtos. Recomendo ação imediata para evitar perda de vendas.'
        };

        return responses[question.toLowerCase()] || 
               'Estou analisando seus dados. Em um sistema completo, isso se conectaria a modelos avançados de IA.';
    }
}

// Inicializar IA
let aiAssistant;

document.addEventListener('DOMContentLoaded', function() {
    // Será inicializado após o inventory
    setTimeout(() => {
        if (window.inventory) {
            aiAssistant = new AIAssistant(window.inventory);
        }
    }, 1000);
});