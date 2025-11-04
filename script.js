// script.js - Sistema Principal de Gerenciamento de Estoque
class InventorySystem {
    constructor() {
        this.products = this.loadProducts();
        this.backups = this.loadBackups();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderProducts();
        this.updateDashboard();
        this.generateAIInsights();
        this.initCharts();
        this.setupAutoBackup();
        this.showToast('Sistema StockMaster Pro carregado!', 'success');
    }

    // ========== SISTEMA DE ARMAZENAMENTO ==========
    loadProducts() {
        try {
            const saved = localStorage.getItem('inventoryProducts');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            return [];
        }
    }

    saveProducts() {
        try {
            localStorage.setItem('inventoryProducts', JSON.stringify(this.products));
            this.renderProducts();
            this.updateDashboard();
            this.generateAIInsights();
            this.updateCharts();
            this.updateNotifications();
        } catch (error) {
            console.error('Erro ao salvar produtos:', error);
            this.showToast('Erro ao salvar dados!', 'danger');
        }
    }

    // ========== CONFIGURAÇÃO DE EVENTOS ==========
    setupEventListeners() {
        // Formulário de adição
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });

        // Importação de arquivos
        document.getElementById('importFile')?.addEventListener('change', (e) => {
            this.importData(e);
        });

        // Navegação suave
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.target.getAttribute('href');
                this.scrollToSection(target);
            });
        });

        // Evento de mudança de tema
        document.addEventListener('themeChanged', (e) => {
            this.handleThemeChange(e.detail);
        });
    }

    handleThemeChange(themeDetail) {
        // Re-renderizar componentes que dependem de cores
        this.updateDashboard();
        this.updateCharts();
    }

    // ========== GERENCIAMENTO DE PRODUTOS ==========
    addProduct() {
        const product = {
            id: Date.now() + Math.random(),
            name: document.getElementById('productName').value.trim(),
            category: document.getElementById('productCategory').value,
            quantity: parseInt(document.getElementById('productQuantity').value),
            minStock: parseInt(document.getElementById('productMinStock').value),
            price: parseFloat(document.getElementById('productPrice').value),
            lastUpdated: new Date().toLocaleDateString('pt-BR'),
            createdAt: new Date().toISOString()
        };

        // Validação
        if (!this.validateProduct(product)) return;

        this.products.push(product);
        this.saveProducts();
        document.getElementById('productForm').reset();
        
        this.showToast('Produto adicionado com sucesso!', 'success');
        this.autoBackup();
    }

    validateProduct(product) {
        if (product.quantity < 0 || product.minStock < 0 || product.price < 0) {
            this.showToast('Valores não podem ser negativos!', 'warning');
            return false;
        }

        if (!product.name) {
            this.showToast('Nome do produto é obrigatório!', 'warning');
            return false;
        }

        if (product.name.length < 2) {
            this.showToast('Nome do produto muito curto!', 'warning');
            return false;
        }

        return true;
    }

    quickAddSample() {
        const sampleProducts = [
            { name: 'Notebook Dell', category: 'eletronicos', quantity: 5, minStock: 2, price: 2500.00 },
            { name: 'Mouse Gamer', category: 'eletronicos', quantity: 15, minStock: 5, price: 89.90 },
            { name: 'Teclado Mecânico', category: 'eletronicos', quantity: 8, minStock: 3, price: 199.99 },
            { name: 'Camiseta Básica', category: 'roupas', quantity: 25, minStock: 10, price: 29.90 },
            { name: 'Arroz 5kg', category: 'alimentos', quantity: 30, minStock: 15, price: 24.90 }
        ];

        sampleProducts.forEach((sample, index) => {
            setTimeout(() => {
                const product = {
                    id: Date.now() + Math.random() + index,
                    ...sample,
                    lastUpdated: new Date().toLocaleDateString('pt-BR'),
                    createdAt: new Date().toISOString()
                };
                this.products.push(product);
            }, index * 200);
        });

        setTimeout(() => {
            this.saveProducts();
            this.showToast(`${sampleProducts.length} produtos de exemplo adicionados!`, 'success');
        }, sampleProducts.length * 200);
    }

    renderProducts() {
        const tbody = document.getElementById('productsTable');
        const filteredProducts = this.getFilteredProducts();

        if (filteredProducts.length === 0) {
            tbody.innerHTML = this.getEmptyStateHTML();
            return;
        }

        tbody.innerHTML = filteredProducts.map(product => this.getProductRowHTML(product)).join('');
    }

    getEmptyStateHTML() {
        return `
            <tr>
                <td colspan="7" class="text-center py-5">
                    <div class="text-muted">
                        <i class="bi bi-inbox display-4 d-block mb-3"></i>
                        <h5>Nenhum produto encontrado</h5>
                        <p class="mb-0">Comece adicionando seu primeiro produto acima</p>
                    </div>
                </td>
            </tr>
        `;
    }

    getProductRowHTML(product) {
        return `
            <tr class="fade-in-up ${this.getProductRowClass(product)}" style="animation-delay: ${Math.random() * 0.3}s">
                <td>
                    <div class="d-flex align-items-center">
                        <div class="product-icon me-3">
                            <i class="bi bi-${this.getProductIcon(product.category)}"></i>
                        </div>
                        <div>
                            <strong>${this.escapeHtml(product.name)}</strong>
                            <br>
                            <small class="text-muted">ID: ${product.id.toString().slice(-6)}</small>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge badge-premium bg-secondary">${this.getCategoryLabel(product.category)}</span>
                </td>
                <td>
                    <span class="fw-bold ${this.getQuantityClass(product)}">${product.quantity}</span>
                </td>
                <td>${product.minStock}</td>
                <td>
                    <strong class="text-success">R$ ${product.price.toFixed(2)}</strong>
                </td>
                <td>
                    ${this.getStatusBadge(product)}
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-success" onclick="inventory.updateQuantity(${product.id}, 1)" 
                                title="Adicionar uma unidade">
                            <i class="bi bi-plus"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="inventory.updateQuantity(${product.id}, -1)"
                                ${product.quantity === 0 ? 'disabled' : ''} 
                                title="Remover uma unidade">
                            <i class="bi bi-dash"></i>
                        </button>
                        <button class="btn btn-outline-primary" onclick="inventory.editProduct(${product.id})"
                                title="Editar produto">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="inventory.deleteProduct(${product.id})"
                                title="Excluir produto">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
            ${this.getProductAlertHTML(product)}
        `;
    }

    getProductIcon(category) {
        const icons = {
            'eletronicos': 'laptop',
            'roupas': 'tshirt',
            'alimentos': 'egg-fried',
            'moveis': 'chair',
            'outros': 'box'
        };
        return icons[category] || 'box';
    }

    getProductAlertHTML(product) {
        if (product.quantity === 0) {
            return '<tr class="table-danger"><td colspan="7" class="p-2"><small class="text-danger"><i class="bi bi-x-circle"></i> PRODUTO EM FALTA - Reposição urgente necessária</small></td></tr>';
        }
        if (product.quantity <= product.minStock) {
            return '<tr class="table-warning"><td colspan="7" class="p-2"><small class="text-warning"><i class="bi bi-exclamation-triangle"></i> Estoque baixo - Considere repor</small></td></tr>';
        }
        return '';
    }

    // ========== CONTINUA NO PRÓXIMO ARQUIVO... ==========

        // ========== CONTINUAÇÃO DO script.js ==========

    getFilteredProducts() {
        switch (this.currentFilter) {
            case 'low':
                return this.products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
            case 'out':
                return this.products.filter(p => p.quantity === 0);
            default:
                return this.products;
        }
    }

    getProductRowClass(product) {
        if (product.quantity === 0) return 'table-danger';
        if (product.quantity <= product.minStock) return 'table-warning';
        return '';
    }

    getQuantityClass(product) {
        if (product.quantity === 0) return 'text-danger';
        if (product.quantity <= product.minStock) return 'text-warning';
        return 'text-dark';
    }

    getStatusBadge(product) {
        if (product.quantity === 0) {
            return '<span class="badge bg-danger">Em Falta</span>';
        } else if (product.quantity <= product.minStock) {
            return '<span class="badge bg-warning">Estoque Baixo</span>';
        } else {
            return '<span class="badge bg-success">Normal</span>';
        }
    }

    getCategoryLabel(category) {
        const categories = {
            'eletronicos': 'Eletrônicos',
            'roupas': 'Roupas',
            'alimentos': 'Alimentos',
            'moveis': 'Móveis',
            'outros': 'Outros'
        };
        return categories[category] || category;
    }

    updateQuantity(productId, change) {
        const product = this.products.find(p => p.id === productId);
        if (product) {
            const newQuantity = Math.max(0, product.quantity + change);
            
            if (newQuantity !== product.quantity) {
                product.quantity = newQuantity;
                product.lastUpdated = new Date().toLocaleDateString('pt-BR');
                this.saveProducts();
                
                const action = change > 0 ? 'adicionada' : 'removida';
                this.showToast(`Uma unidade ${action} de ${product.name}`, 'info');
            }
        }
    }

    editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product) {
            document.getElementById('editProductId').value = product.id;
            document.getElementById('editProductName').value = product.name;
            document.getElementById('editProductQuantity').value = product.quantity;
            document.getElementById('editProductMinStock').value = product.minStock;
            document.getElementById('editProductPrice').value = product.price;

            const modal = new bootstrap.Modal(document.getElementById('editProductModal'));
            modal.show();
        }
    }

    saveProductEdit() {
        const productId = parseInt(document.getElementById('editProductId').value);
        const product = this.products.find(p => p.id === productId);

        if (product) {
            product.name = document.getElementById('editProductName').value.trim();
            product.quantity = parseInt(document.getElementById('editProductQuantity').value);
            product.minStock = parseInt(document.getElementById('editProductMinStock').value);
            product.price = parseFloat(document.getElementById('editProductPrice').value);
            product.lastUpdated = new Date().toLocaleDateString('pt-BR');

            this.saveProducts();
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('editProductModal'));
            modal.hide();
            
            this.showToast('Produto atualizado com sucesso!', 'success');
        }
    }

    deleteProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product && confirm(`Tem certeza que deseja excluir o produto "${product.name}"?`)) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveProducts();
            this.showToast('Produto excluído com sucesso!', 'warning');
        }
    }

    // ========== DASHBOARD E RELATÓRIOS ==========

    updateDashboard() {
        // Total de produtos
        document.getElementById('totalProducts').textContent = this.products.length;

        // Valor total do estoque
        const totalValue = this.products.reduce((sum, product) => 
            sum + (product.quantity * product.price), 0
        );
        document.getElementById('totalValue').textContent = `R$ ${totalValue.toFixed(2)}`;

        // Produtos com estoque baixo
        const lowStockCount = this.products.filter(p => 
            p.quantity <= p.minStock && p.quantity > 0
        ).length;
        document.getElementById('lowStockCount').textContent = lowStockCount;

        // Produtos em falta
        const outOfStockCount = this.products.filter(p => p.quantity === 0).length;
        document.getElementById('outOfStockCount').textContent = outOfStockCount;

        // Atualizar alertas
        this.updateAlerts();
        
        // Atualizar notificações
        this.updateNotifications();
    }

    updateAlerts() {
        const alertsContainer = document.getElementById('alertsContainer');
        const lowStockProducts = this.products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
        const outOfStockProducts = this.products.filter(p => p.quantity === 0);

        let alerts = [];

        if (outOfStockProducts.length > 0) {
            alerts.push(`
                <div class="alert alert-danger-custom alert-custom fade-in-up">
                    <i class="bi bi-x-circle-fill"></i>
                    <strong>URGENTE:</strong> ${outOfStockProducts.length} produto(s) em falta no estoque!
                    <button class="btn btn-sm btn-outline-danger ms-2" onclick="inventory.filterProducts('out')">
                        Ver Detalhes
                    </button>
                </div>
            `);
        }

        if (lowStockProducts.length > 0) {
            alerts.push(`
                <div class="alert alert-warning-custom alert-custom fade-in-up">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                    <strong>ATENÇÃO:</strong> ${lowStockProducts.length} produto(s) com estoque baixo
                    <button class="btn btn-sm btn-outline-warning ms-2" onclick="inventory.filterProducts('low')">
                        Ver Detalhes
                    </button>
                </div>
            `);
        }

        if (alerts.length === 0 && this.products.length > 0) {
            alerts.push(`
                <div class="alert alert-success-custom alert-custom fade-in-up">
                    <i class="bi bi-check-circle-fill"></i>
                    <strong>Tudo sob controle!</strong> Todos os produtos estão com estoque normal
                </div>
            `);
        }

        alertsContainer.innerHTML = alerts.join('');
    }

    updateNotifications() {
        if (window.notificationManager) {
            notificationManager.generateStockNotifications(this.products);
        }
    }

    // ========== SISTEMA DE IA E INSIGHTS ==========

    generateAIInsights() {
        const insightsContainer = document.getElementById('aiInsights');
        
        if (this.products.length === 0) {
            insightsContainer.innerHTML = this.getEmptyInsightsHTML();
            return;
        }

        const insights = this.calculateInsights();
        insightsContainer.innerHTML = insights.map(insight => this.getInsightHTML(insight)).join('');
    }

    getEmptyInsightsHTML() {
        return `
            <div class="text-center text-muted py-3">
                <i class="bi bi-robot display-4 d-block mb-2"></i>
                <h6>Insights Inteligentes</h6>
                <small>Cadastre produtos para ver análises automáticas</small>
            </div>
        `;
    }

    calculateInsights() {
        const totalValue = this.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const lowStockProducts = this.products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
        const outOfStockProducts = this.products.filter(p => p.quantity === 0);
        
        // Produto mais valioso
        const mostValuable = this.products.reduce((max, p) => 
            (p.quantity * p.price) > (max.quantity * max.price) ? p : max, this.products[0]
        );

        // Categoria com mais produtos
        const categoryCount = {};
        this.products.forEach(p => {
            categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
        });
        const mostCommonCategory = Object.keys(categoryCount).reduce((a, b) => 
            categoryCount[a] > categoryCount[b] ? a : b
        );

        // Produto com melhor giro (estoque mais baixo em relação ao mínimo)
        const bestTurnover = this.products.filter(p => p.quantity > 0)
            .reduce((best, p) => {
                const turnover = p.quantity / p.minStock;
                return turnover > best.turnover ? {product: p, turnover} : best;
            }, {product: null, turnover: 0});

        const insights = [];

        // Insights críticos primeiro
        if (outOfStockProducts.length > 0) {
            insights.push({
                type: 'danger',
                icon: 'lightning-charge',
                title: 'Prioridade Máxima',
                message: `${outOfStockProducts.length} produto(s) em falta precisam de reposição urgente`
            });
        }

        if (lowStockProducts.length > 0) {
            insights.push({
                type: 'warning',
                icon: 'graph-down',
                title: 'Atenção Necessária',
                message: `${lowStockProducts.length} produto(s) com estoque baixo - considere repor`
            });
        }

        // Insights informativos
        insights.push({
            type: 'info',
            icon: 'gem',
            title: 'Produto Destaque',
            message: `"${mostValuable.name}" é seu produto mais valioso (R$ ${(mostValuable.quantity * mostValuable.price).toFixed(2)})`
        });

        insights.push({
            type: 'success',
            icon: 'tags',
            title: 'Categoria Principal',
            message: `"${this.getCategoryLabel(mostCommonCategory)}" é sua categoria com mais produtos`
        });

        if (bestTurnover.product) {
            insights.push({
                type: 'primary',
                icon: 'arrow-repeat',
                title: 'Melhor Giro',
                message: `"${bestTurnover.product.name}" tem o melhor giro de estoque`
            });
        }

        insights.push({
            type: 'secondary',
            icon: 'piggy-bank',
            title: 'Investimento Total',
            message: `Seu estoque vale R$ ${totalValue.toFixed(2)}`
        });

        return insights;
    }

    getInsightHTML(insight) {
        return `
            <div class="alert alert-${insight.type} alert-sm mb-2 fade-in-up">
                <i class="bi bi-${insight.icon}"></i>
                <strong>${insight.title}:</strong> ${insight.message}
            </div>
        `;
    }

    // ========== SISTEMA DE GRÁFICOS ==========

    initCharts() {
        if (window.chartManager) {
            chartManager.initStockChart();
            this.updateCharts();
        }
    }

    updateCharts() {
        if (window.chartManager) {
            chartManager.updateStockChart(this.products);
        }
    }

    // ========== SISTEMA DE BACKUP ==========

    loadBackups() {
        try {
            const saved = localStorage.getItem('inventoryBackups');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Erro ao carregar backups:', error);
            return [];
        }
    }

    saveBackups() {
        try {
            localStorage.setItem('inventoryBackups', JSON.stringify(this.backups));
        } catch (error) {
            console.error('Erro ao salvar backups:', error);
        }
    }

    createBackup(description = 'Backup manual') {
        try {
            const backup = {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                description: description,
                data: JSON.parse(JSON.stringify(this.products)),
                productCount: this.products.length,
                totalValue: this.products.reduce((sum, p) => sum + (p.quantity * p.price), 0),
                size: JSON.stringify(this.products).length
            };

            this.backups.unshift(backup);
            
            // Manter apenas os 10 backups mais recentes
            if (this.backups.length > 10) {
                this.backups = this.backups.slice(0, 10);
            }

            this.saveBackups();
            this.showToast(`Backup criado: ${description}`, 'success');
            
            return backup;
            
        } catch (error) {
            console.error('Erro ao criar backup:', error);
            this.showToast('Erro ao criar backup!', 'danger');
        }
    }

    setupAutoBackup() {
        // Backup automático a cada 50 operações de salvamento
        let saveCount = 0;
        const originalSave = this.saveProducts.bind(this);
        
        this.saveProducts = function() {
            originalSave();
            saveCount++;
            
            if (saveCount >= 50) {
                this.autoBackup();
                saveCount = 0;
            }
        }.bind(this);
    }

    autoBackup() {
        if (this.products.length > 0) {
            this.createBackup('Backup automático');
        }
    }

    // ========== UTILITÁRIOS ==========

    filterProducts(filter) {
        this.currentFilter = filter;
        this.renderProducts();
        
        // Feedback visual nos botões
        document.querySelectorAll('.btn-group .btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    scrollToSection(sectionId) {
        const element = document.querySelector(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} position-fixed`;
        toast.style.cssText = `
            top: 20px; 
            right: 20px; 
            z-index: 9999; 
            min-width: 300px;
            box-shadow: 0 4px 25px var(--shadow);
            border: none;
            border-radius: 12px;
            animation: slideInRight 0.5s ease-out;
        `;
        toast.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <span>${message}</span>
                <button type="button" class="btn-close" onclick="this.parentElement.parentElement.remove()"></button>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 4000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ========== EXPORT/IMPORT ==========

    exportData() {
        try {
            const data = {
                products: this.products,
                exportDate: new Date().toISOString(),
                totalProducts: this.products.length,
                totalValue: this.products.reduce((sum, p) => sum + (p.quantity * p.price), 0),
                system: 'StockMaster Pro',
                version: '2.0'
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { 
                type: 'application/json' 
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `stockmaster-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showToast('Dados exportados com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            this.showToast('Erro ao exportar dados!', 'danger');
        }
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!confirm('Deseja importar os dados? Isso substituirá seus dados atuais.')) {
            event.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (!data.products || !Array.isArray(data.products)) {
                    throw new Error('Formato de arquivo inválido');
                }

                const validProducts = data.products.filter(product => 
                    product.name && 
                    typeof product.quantity === 'number' &&
                    typeof product.price === 'number'
                );

                if (validProducts.length === 0) {
                    throw new Error('Nenhum produto válido encontrado no arquivo');
                }

                // Criar backup antes da importação
                this.createBackup('Pré-importação');

                this.products = validProducts.map(product => ({
                    ...product,
                    id: product.id || Date.now() + Math.random(),
                    lastUpdated: new Date().toLocaleDateString('pt-BR')
                }));

                this.saveProducts();
                this.showToast(`${validProducts.length} produtos importados com sucesso!`, 'success');
                
            } catch (error) {
                console.error('Erro na importação:', error);
                this.showToast('Erro ao importar arquivo: ' + error.message, 'danger');
            }
            
            event.target.value = '';
        };

        reader.onerror = () => {
            this.showToast('Erro ao ler o arquivo!', 'danger');
            event.target.value = '';
        };

        reader.readAsText(file);
    }
}

// ========== INICIALIZAÇÃO DO SISTEMA ==========

let inventory;

document.addEventListener('DOMContentLoaded', function() {
    inventory = new InventorySystem();
});

// Funções globais para acesso via HTML
function filterProducts(type) {
    if (inventory) {
        inventory.filterProducts(type);
    }
}

function saveProductEdit() {
    if (inventory) {
        inventory.saveProductEdit();
    }
}