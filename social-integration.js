// social-integration.js - Sistema de Compartilhamento e Integração Social
class SocialIntegration {
    constructor(gameSystem, certificateSystem) {
        this.gameSystem = gameSystem;
        this.certificateSystem = certificateSystem;
        this.sharingHistory = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupSharingButtons();
    }

    setupEventListeners() {
        document.addEventListener('achievementUnlocked', (e) => {
            this.onAchievementUnlocked(e.detail.achievement);
        });

        document.addEventListener('certificateUnlocked', (e) => {
            this.onCertificateUnlocked(e.detail.certificate);
        });

        document.addEventListener('goalCompleted', (e) => {
            this.onGoalCompleted(e.detail.goal);
        });
    }

    setupSharingButtons() {
        // Adicionar botões de compartilhamento na interface
        this.createShareButtons();
    }

    createShareButtons() {
        const shareContainer = document.createElement('div');
        shareContainer.id = 'socialShareContainer';
        shareContainer.className = 'social-share-container';
        shareContainer.innerHTML = `
            <div class="share-header">
                <h6><i class="bi bi-share"></i> Compartilhar Conquistas</h6>
            </div>
            <div class="share-buttons">
                <button class="btn btn-sm btn-outline-primary share-btn" data-platform="linkedin">
                    <i class="bi bi-linkedin"></i> LinkedIn
                </button>
                <button class="btn btn-sm btn-outline-info share-btn" data-platform="twitter">
                    <i class="bi bi-twitter"></i> Twitter
                </button>
                <button class="btn btn-sm btn-outline-success share-btn" data-platform="whatsapp">
                    <i class="bi bi-whatsapp"></i> WhatsApp
                </button>
                <button class="btn btn-sm btn-outline-secondary share-btn" data-platform="copy">
                    <i class="bi bi-link-45deg"></i> Copiar Link
                </button>
            </div>
        `;

        // Adicionar ao container de conquistas
        const achievementsContainer = document.getElementById('achievementsContainer');
        if (achievementsContainer) {
            achievementsContainer.appendChild(shareContainer);
        }

        // Configurar eventos dos botões
        this.setupShareButtonEvents();
    }

    setupShareButtonEvents() {
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.target.closest('.share-btn').dataset.platform;
                this.shareProgress(platform);
            });
        });
    }

    onAchievementUnlocked(achievement) {
        const message = `🎉 Acabei de desbloquear a conquista "${achievement.name}" no StockMaster Pro! ${achievement.description}`;
        this.suggestShare(achievement.name, message, 'achievement');
    }

    onCertificateUnlocked(certificate) {
        const message = `🏆 Acabei de ganhar o certificado "${certificate.name}" no StockMaster Pro! Nível ${certificate.level} - ${certificate.description}`;
        this.suggestShare(certificate.name, message, 'certificate');
    }

    onGoalCompleted(goal) {
        const message = `🎯 Acabei de completar a meta "${goal.name}" no StockMaster Pro! ${goal.description}`;
        this.suggestShare(goal.name, message, 'goal');
    }

    suggestShare(title, message, type) {
        // Mostrar modal de sugestão de compartilhamento
        this.showShareSuggestion(title, message, type);
    }

    showShareSuggestion(title, message, type) {
        const modal = document.createElement('div');
        modal.className = 'share-suggestion-modal';
        modal.innerHTML = `
            <div class="share-suggestion-content">
                <div class="share-header">
                    <h5>🎉 Conquista Destacável!</h5>
                    <button class="btn-close" onclick="this.closest('.share-suggestion-modal').remove()"></button>
                </div>
                <div class="share-body">
                    <div class="share-preview">
                        <strong>${title}</strong>
                        <p>${message}</p>
                    </div>
                    <div class="share-options">
                        <button class="btn btn-primary" onclick="socialIntegration.shareProgress('linkedin')">
                            <i class="bi bi-linkedin"></i> LinkedIn
                        </button>
                        <button class="btn btn-info" onclick="socialIntegration.shareProgress('twitter')">
                            <i class="bi bi-twitter"></i> Twitter
                        </button>
                        <button class="btn btn-success" onclick="socialIntegration.shareProgress('whatsapp')">
                            <i class="bi bi-whatsapp"></i> WhatsApp
                        </button>
                        <button class="btn btn-secondary" onclick="socialIntegration.shareProgress('copy')">
                            <i class="bi bi-link-45deg"></i> Copiar
                        </button>
                    </div>
                    <div class="share-footer">
                        <button class="btn btn-outline-secondary" onclick="this.closest('.share-suggestion-modal').remove()">
                            Talvez depois
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    shareProgress(platform) {
        const progress = this.getShareableProgress();
        const message = this.generateShareMessage(progress);
        const url = this.generateShareableURL(progress);

        switch (platform) {
            case 'linkedin':
                this.shareOnLinkedIn(message, url);
                break;
            case 'twitter':
                this.shareOnTwitter(message, url);
                break;
            case 'whatsapp':
                this.shareOnWhatsApp(message, url);
                break;
            case 'copy':
                this.copyToClipboard(message + ' ' + url);
                break;
        }

        this.recordShare(platform, progress);
    }

    getShareableProgress() {
        const achievements = this.gameSystem ? this.gameSystem.getAchievementsProgress() : { unlocked: 0, points: 0 };
        const goals = goalsSystem ? goalsSystem.getGoalsProgress() : { completed: 0, completionRate: 0 };
        const certificates = this.certificateSystem ? 
            Object.values(this.certificateSystem.certificates).filter(c => c.unlocked).length : 0;

        return {
            achievements: achievements.unlocked,
            points: achievements.points,
            goals: goals.completed,
            completionRate: goals.completionRate,
            certificates: certificates,
            totalProducts: window.inventory ? window.inventory.products.length : 0,
            stockValue: window.inventory ? 
                window.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0) : 0,
            timestamp: new Date()
        };
    }

    generateShareMessage(progress) {
        const messages = [
            `🚀 Estou dominando o StockMaster Pro! ${progress.achievements} conquistas, ${progress.points} pontos e R$ ${Math.round(progress.stockValue)} em estoque!`,
            `🏆 Minha jornada no StockMaster Pro: ${progress.goals} metas concluídas, ${progress.certificates} certificados e ${progress.totalProducts} produtos!`,
            `💪 Resultados incríveis com StockMaster Pro: ${progress.completionRate}% das metas concluídas e gestão de R$ ${Math.round(progress.stockValue)} em estoque!`,
            `📊 Transformando minha gestão com StockMaster Pro: ${progress.achievements} conquistas desbloqueadas e ${progress.points} pontos de eficiência!`
        ];

        return messages[Math.floor(Math.random() * messages.length)];
    }

    generateShareableURL(progress) {
        // Em um sistema real, isso geraria um link para uma página de demonstração
        const baseURL = 'https://stockmaster-pro.com/progress';
        const params = new URLSearchParams({
            a: progress.achievements,
            p: progress.points,
            g: progress.goals,
            c: progress.certificates,
            t: progress.timestamp.getTime()
        });

        return `${baseURL}?${params.toString()}`;
    }

    shareOnLinkedIn(message, url) {
        const linkedinURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&summary=${encodeURIComponent(message)}`;
        this.openShareWindow(linkedinURL, 'Compartilhar no LinkedIn');
    }

    shareOnTwitter(message, url) {
        const twitterURL = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}`;
        this.openShareWindow(twitterURL, 'Compartilhar no Twitter');
    }

    shareOnWhatsApp(message, url) {
        const whatsappURL = `https://wa.me/?text=${encodeURIComponent(message + ' ' + url)}`;
        this.openShareWindow(whatsappURL, 'Compartilhar no WhatsApp');
    }

    openShareWindow(url, title) {
        const width = 600;
        const height = 400;
        const left = (screen.width - width) / 2;
        const top = (screen.height - height) / 2;

        window.open(url, title, `width=${width},height=${height},left=${left},top=${top}`);
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Link copiado para a área de transferência!', 'success');
        } catch (err) {
            // Fallback para navegadores antigos
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Link copiado para a área de transferência!', 'success');
        }
    }

    recordShare(platform, progress) {
        const shareRecord = {
            platform,
            progress,
            timestamp: new Date()
        };

        this.sharingHistory.push(shareRecord);
        this.saveSharingHistory();

        // Mostrar confirmação
        this.showToast(`Progresso compartilhado no ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`, 'success');
    }

    saveSharingHistory() {
        localStorage.setItem('sharingHistory', JSON.stringify(this.sharingHistory));
    }

    loadSharingHistory() {
        const saved = localStorage.getItem('sharingHistory');
        if (saved) {
            this.sharingHistory = JSON.parse(saved);
        }
    }

    showToast(message, type) {
        if (window.inventory && window.inventory.showToast) {
            window.inventory.showToast(message, type);
        } else {
            // Fallback simples
            const toast = document.createElement('div');
            toast.className = `alert alert-${type} position-fixed`;
            toast.style.cssText = 'top: 20px; right: 20px; z-index: 9999;';
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        }
    }

    // Gerar relatório de progresso para compartilhamento
    generateProgressReport() {
        const progress = this.getShareableProgress();
        
        return {
            title: "Meu Progresso no StockMaster Pro",
            content: `
                📊 Relatório de Progresso - StockMaster Pro

                🏆 Conquistas: ${progress.achievements} desbloqueadas
                ⭐ Pontos: ${progress.points} pontos de eficiência
                🎯 Metas: ${progress.goals} concluídas (${progress.completionRate}%)
                📜 Certificados: ${progress.certificates} conquistados
                📦 Produtos: ${progress.totalProducts} cadastrados
                💰 Valor do Estoque: R$ ${Math.round(progress.stockValue)}
                
                🚀 Continuando minha jornada de gestão eficiente!
            `,
            progress: progress
        };
    }

    // Compartilhar relatório completo
    shareFullReport(platform) {
        const report = this.generateProgressReport();
        const url = this.generateShareableURL(report.progress);
        
        const message = `📈 ${report.title}\n\n${report.content}\n\n${url}`;
        
        switch (platform) {
            case 'linkedin':
                this.shareOnLinkedIn(message, url);
                break;
            case 'twitter':
                this.shareOnTwitter(message, url);
                break;
            case 'whatsapp':
                this.shareOnWhatsApp(message, url);
                break;
            case 'copy':
                this.copyToClipboard(message);
                break;
        }
    }
}

// Inicializar sistema de integração social
let socialIntegration;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.gameSystem) {
            socialIntegration = new SocialIntegration(window.gameSystem, window.certificateSystem);
        }
    }, 4000);
});