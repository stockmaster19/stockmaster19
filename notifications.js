// notifications.js - Sistema de Notificações Inteligentes
class NotificationManager {
    constructor() {
        this.notifications = this.loadNotifications();
        this.init();
    }

    init() {
        this.renderNotifications();
        this.setupAutoCleanup();
    }

    loadNotifications() {
        try {
            const saved = localStorage.getItem('inventoryNotifications');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Erro ao carregar notificações:', error);
            return [];
        }
    }

    saveNotifications() {
        try {
            localStorage.setItem('inventoryNotifications', JSON.stringify(this.notifications));
            this.renderNotifications();
        } catch (error) {
            console.error('Erro ao salvar notificações:', error);
        }
    }

    addNotification(type, title, message, priority = 'medium') {
        const notification = {
            id: Date.now() + Math.random(),
            type: type, // 'info', 'warning', 'danger', 'success'
            title: title,
            message: message,
            priority: priority, // 'low', 'medium', 'high', 'critical'
            timestamp: new Date().toISOString(),
            read: false
        };

        this.notifications.unshift(notification);
        
        // Manter apenas as 50 notificações mais recentes
        if (this.notifications.length > 50) {
            this.notifications = this.notifications.slice(0, 50);
        }

        this.saveNotifications();
        this.updateNotificationBadge();
        
        // Mostrar toast se for prioridade alta
        if (priority === 'high' || priority === 'critical') {
            this.showNotificationToast(notification);
        }

        return notification;
    }

    renderNotifications() {
        const container = document.getElementById('notificationsList');
        const badge = document.getElementById('notificationCount');
        
        if (!container) return;

        const unreadCount = this.notifications.filter(n => !n.read).length;

        // Atualizar badge
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline' : 'none';
        }

        if (this.notifications.length === 0) {
            container.innerHTML = '<li><a class="dropdown-item text-center text-muted" href="#">Nenhuma notificação</a></li>';
            return;
        }

        container.innerHTML = this.notifications.slice(0, 10).map(notification => `
            <li>
                <a class="dropdown-item ${notification.read ? '' : 'fw-bold'}" href="#" onclick="notificationManager.markAsRead(${notification.id})">
                    <div class="d-flex w-100 justify-content-between">
                        <span class="mb-1">
                            <i class="bi bi-${this.getNotificationIcon(notification.type)} text-${notification.type} me-2"></i>
                            ${notification.title}
                        </span>
                        <small class="text-muted">${this.formatTime(notification.timestamp)}</small>
                    </div>
                    <small class="text-muted">${notification.message}</small>
                </a>
            </li>
        `).join('') + `
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item text-center small" href="#" onclick="notificationManager.clearAll()">
                <i class="bi bi-trash"></i> Limpar todas
            </a></li>
        `;
    }

    getNotificationIcon(type) {
        const icons = {
            'info': 'info-circle',
            'warning': 'exclamation-triangle',
            'danger': 'x-circle',
            'success': 'check-circle'
        };
        return icons[type] || 'bell';
    }

    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
        }
    }

    markAllAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.saveNotifications();
    }

    clearAll() {
        if (confirm('Tem certeza que deseja limpar todas as notificações?')) {
            this.notifications = [];
            this.saveNotifications();
        }
    }

    clearRead() {
        this.notifications = this.notifications.filter(n => !n.read);
        this.saveNotifications();
    }

    updateNotificationBadge() {
        const badge = document.getElementById('notificationCount');
        if (badge) {
            const unreadCount = this.notifications.filter(n => !n.read).length;
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline' : 'none';
        }
    }

    showNotificationToast(notification) {
        if (window.inventory) {
            window.inventory.showToast(`${notification.title}: ${notification.message}`, notification.type);
        }
    }

    formatTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffMs = now - time;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Agora';
        if (diffMins < 60) return `${diffMins}min`;
        if (diffHours < 24) return `${diffHours}h`;
        if (diffDays < 7) return `${diffDays}d`;
        return time.toLocaleDateString('pt-BR');
    }

    setupAutoCleanup() {
        // Limpar notificações antigas automaticamente (7 dias)
        setInterval(() => {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            
            this.notifications = this.notifications.filter(notification => 
                new Date(notification.timestamp) > sevenDaysAgo
            );
            
            this.saveNotifications();
        }, 24 * 60 * 60 * 1000); // Verificar a cada 24 horas
    }

    // Gerar notificações baseadas no estoque
    generateStockNotifications(products) {
        const lowStockProducts = products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
        const outOfStockProducts = products.filter(p => p.quantity === 0);

        // Limpar notificações antigas de estoque
        this.notifications = this.notifications.filter(n => 
            !n.title.includes('Estoque') || new Date(n.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
        );

        // Notificações para produtos em falta
        outOfStockProducts.forEach(product => {
            this.addNotification(
                'danger',
                'Produto em Falta',
                `${product.name} está sem estoque`,
                'critical'
            );
        });

        // Notificações para estoque baixo
        lowStockProducts.forEach(product => {
            this.addNotification(
                'warning',
                'Estoque Baixo',
                `${product.name} está com estoque baixo (${product.quantity} unidades)`,
                'high'
            );
        });

        // Notificação de resumo se necessário
        if (outOfStockProducts.length > 0 || lowStockProducts.length > 0) {
            const totalAlerts = outOfStockProducts.length + lowStockProducts.length;
            this.addNotification(
                'info',
                'Resumo do Estoque',
                `${totalAlerts} produtos precisam de atenção`,
                'medium'
            );
        }
    }
}

// Inicializar gerenciador de notificações
let notificationManager;

document.addEventListener('DOMContentLoaded', function() {
    notificationManager = new NotificationManager();
});