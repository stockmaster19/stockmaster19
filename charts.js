// charts.js - Sistema de Gráficos e Visualizações
class ChartManager {
    constructor() {
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Recriar gráficos quando o tema mudar
        document.addEventListener('themeChanged', () => {
            this.refreshAllCharts();
        });
    }

    initStockChart() {
        const ctx = document.getElementById('stockChart');
        if (!ctx) return;

        // Destruir gráfico existente
        if (this.charts.stock) {
            this.charts.stock.destroy();
        }

        const theme = themeManager?.getCurrentTheme() || { colors: {} };

        this.charts.stock = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Estoque Normal', 'Estoque Baixo', 'Em Falta'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: [
                        theme.colors.success || '#28a745',
                        theme.colors.warning || '#ffc107',
                        theme.colors.danger || '#dc3545'
                    ],
                    borderWidth: 3,
                    borderColor: theme.colors.background || '#ffffff',
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: theme.colors.text,
                            font: {
                                size: 12,
                                weight: '500'
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.colors.cardBg,
                        titleColor: theme.colors.text,
                        bodyColor: theme.colors.text,
                        borderColor: theme.colors.border,
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} produtos`;
                            }
                        }
                    }
                },
                cutout: '60%',
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        });
    }

    updateStockChart(products) {
        if (!this.charts.stock) {
            this.initStockChart();
        }

        const normal = products.filter(p => p.quantity > p.minStock).length;
        const low = products.filter(p => p.quantity <= p.minStock && p.quantity > 0).length;
        const out = products.filter(p => p.quantity === 0).length;

        this.charts.stock.data.datasets[0].data = [normal, low, out];
        this.charts.stock.update();
    }

    initSalesChart() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        const theme = themeManager?.getCurrentTheme() || { colors: {} };

        this.charts.sales = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
                datasets: [{
                    label: 'Vendas Mensais',
                    data: [65, 59, 80, 81, 56, 55],
                    borderColor: theme.colors.primary,
                    backgroundColor: `${theme.colors.primary}20`,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: theme.colors.text
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: theme.colors.border
                        },
                        ticks: {
                            color: theme.colors.text
                        }
                    },
                    x: {
                        grid: {
                            color: theme.colors.border
                        },
                        ticks: {
                            color: theme.colors.text
                        }
                    }
                }
            }
        });
    }

    refreshAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        this.charts = {};
        
        // Re-inicializar gráficos
        setTimeout(() => {
            this.initStockChart();
            if (window.inventory) {
                this.updateStockChart(window.inventory.products);
            }
        }, 100);
    }

    // Método para adicionar novo gráfico
    addChart(canvasId, type, data, options) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.charts[canvasId] = new Chart(ctx, {
            type: type,
            data: data,
            options: options
        });

        return this.charts[canvasId];
    }

    // Destruir gráfico específico
    destroyChart(canvasId) {
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }
    }
}

// Inicializar gerenciador de gráficos
let chartManager;

document.addEventListener('DOMContentLoaded', function() {
    chartManager = new ChartManager();
});