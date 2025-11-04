// certificates.js - Sistema de Certificados e Reconhecimentos
class CertificateSystem {
    constructor(inventorySystem, gameSystem) {
        this.inventory = inventorySystem;
        this.gameSystem = gameSystem;
        this.certificates = this.loadCertificates();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkForNewCertificates();
    }

    setupEventListeners() {
        document.addEventListener('goalCompleted', (e) => this.onGoalCompleted(e.detail.goal));
        document.addEventListener('achievementUnlocked', (e) => this.onAchievementUnlocked(e.detail.achievement));
        document.addEventListener('inventoryUpdated', () => this.checkMilestoneCertificates());
    }

    loadCertificates() {
        return {
            "beginner_certificate": {
                id: "beginner_certificate",
                name: "Certificado de Iniciante",
                description: "Concedido por dominar os fundamentos do sistema",
                requirements: ["first_product", "growth_beginner"],
                icon: "🎓",
                level: "Bronze",
                unlocked: false
            },
            "efficiency_expert": {
                id: "efficiency_expert",
                name: "Especialista em Eficiência",
                description: "Concedido por excelência em gestão de estoque",
                requirements: ["efficiency_guru", "perfect_balance"],
                icon: "⚡",
                level: "Prata",
                unlocked: false
            },
            "data_master": {
                id: "data_master",
                name: "Mestre em Análise de Dados",
                description: "Concedido por domínio avançado de relatórios",
                requirements: ["data_analyst", "system_master"],
                icon: "📊",
                level: "Ouro",
                unlocked: false
            },
            "stock_tycoon": {
                id: "stock_tycoon",
                name: "Magnata do Estoque",
                description: "Concedido por construir um império de estoque",
                requirements: ["growth_expert", "inventory_pro"],
                icon: "💎",
                level: "Diamante",
                unlocked: false
            }
        };
    }

    onGoalCompleted(goal) {
        this.checkForNewCertificates();
    }

    onAchievementUnlocked(achievement) {
        this.checkForNewCertificates();
    }

    checkMilestoneCertificates() {
        const stockValue = this.calculateStockValue();
        const productCount = this.inventory.products.length;

        // Certificado de marco de valor
        if (stockValue >= 5000 && !this.certificates.value_milestone) {
            this.unlockCertificate({
                id: "value_milestone",
                name: "Marco de Valor",
                description: "Atingiu R$ 5.000 em valor de estoque",
                icon: "💰",
                level: "Prata",
                unlocked: true
            });
        }

        // Certificado de variedade
        if (productCount >= 25 && !this.certificates.variety_expert) {
            this.unlockCertificate({
                id: "variety_expert",
                name: "Especialista em Variedade",
                description: "Cadastrou 25 produtos diferentes",
                icon: "📦",
                level: "Bronze",
                unlocked: true
            });
        }
    }

    checkForNewCertificates() {
        Object.values(this.certificates).forEach(certificate => {
            if (!certificate.unlocked && this.meetsRequirements(certificate.requirements)) {
                this.unlockCertificate(certificate);
            }
        });
    }

    meetsRequirements(requirements) {
        return requirements.every(req => {
            // Verifica se é uma conquista
            if (this.gameSystem && this.gameSystem.achievements[req]?.unlocked) {
                return true;
            }
            // Verifica se é uma meta
            if (goalsSystem && goalsSystem.goals[req]?.completed) {
                return true;
            }
            return false;
        });
    }

    unlockCertificate(certificate) {
        certificate.unlocked = true;
        certificate.unlockDate = new Date();
        
        this.showCertificateNotification(certificate);
        this.updateCertificatesDisplay();
        this.saveCertificatesState();
        
        this.dispatchCertificateUnlockedEvent(certificate);
    }

    showCertificateNotification(certificate) {
        const notification = document.createElement('div');
        notification.className = 'certificate-notification';
        notification.innerHTML = `
            <div class="certificate-popup">
                <div class="certificate-badge ${certificate.level.toLowerCase()}">
                    ${certificate.icon}
                </div>
                <div class="certificate-content">
                    <div class="certificate-title">Novo Certificado!</div>
                    <div class="certificate-name">${certificate.name}</div>
                    <div class="certificate-description">${certificate.description}</div>
                    <div class="certificate-level">Nível: ${certificate.level}</div>
                </div>
                <div class="certificate-ribbon">🏆</div>
            </div>
        `;

        document.body.appendChild(notification);

        // Efeito de destaque
        this.highlightCertificateEffect();

        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 1000);
        }, 6000);
    }

    highlightCertificateEffect() {
        const highlight = document.createElement('div');
        highlight.className = 'certificate-highlight';
        document.body.appendChild(highlight);

        setTimeout(() => {
            highlight.classList.add('fade-out');
            setTimeout(() => highlight.remove(), 1000);
        }, 2000);
    }

    updateCertificatesDisplay() {
        const container = document.getElementById('certificatesContainer');
        if (!container) return;

        const unlocked = Object.values(this.certificates).filter(c => c.unlocked);
        const locked = Object.values(this.certificates).filter(c => !c.unlocked);

        container.innerHTML = `
            <div class="certificates-header">
                <h6><i class="bi bi-award"></i> Certificados e Reconhecimentos</h6>
                <small>${unlocked.length} de ${Object.keys(this.certificates).length} conquistados</small>
            </div>

            <div class="certificates-grid">
                ${unlocked.map(cert => this.renderCertificate(cert)).join('')}
                ${locked.map(cert => this.renderCertificate(cert)).join('')}
            </div>

            <div class="certificates-stats">
                <div class="cert-stat">
                    <div class="stat-value">${this.getCertificatesByLevel('Diamante').length}</div>
                    <div class="stat-label">Diamante</div>
                </div>
                <div class="cert-stat">
                    <div class="stat-value">${this.getCertificatesByLevel('Ouro').length}</div>
                    <div class="stat-label">Ouro</div>
                </div>
                <div class="cert-stat">
                    <div class="stat-value">${this.getCertificatesByLevel('Prata').length}</div>
                    <div class="stat-label">Prata</div>
                </div>
                <div class="cert-stat">
                    <div class="stat-value">${this.getCertificatesByLevel('Bronze').length}</div>
                    <div class="stat-label">Bronze</div>
                </div>
            </div>
        `;
    }

    renderCertificate(certificate) {
        return `
            <div class="certificate-item ${certificate.unlocked ? 'unlocked' : 'locked'} ${certificate.level.toLowerCase()}">
                <div class="certificate-badge">
                    ${certificate.icon}
                    ${certificate.unlocked ? 
                        '<div class="certificate-check"><i class="bi bi-check"></i></div>' : 
                        '<div class="certificate-lock"><i class="bi bi-lock"></i></div>'
                    }
                </div>
                <div class="certificate-info">
                    <div class="certificate-name">${certificate.name}</div>
                    <div class="certificate-description">${certificate.description}</div>
                    <div class="certificate-level">${certificate.level}</div>
                    ${certificate.unlocked && certificate.unlockDate ? 
                        `<div class="certificate-date">Conquistado em ${certificate.unlockDate.toLocaleDateString()}</div>` :
                        '<div class="certificate-requirements">Em progresso...</div>'
                    }
                </div>
            </div>
        `;
    }

    getCertificatesByLevel(level) {
        return Object.values(this.certificates).filter(c => c.level === level && c.unlocked);
    }

    calculateStockValue() {
        return this.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    }

    saveCertificatesState() {
        const state = {};
        Object.values(this.certificates).forEach(cert => {
            state[cert.id] = {
                unlocked: cert.unlocked,
                unlockDate: cert.unlockDate
            };
        });
        localStorage.setItem('certificatesState', JSON.stringify(state));
    }

    loadCertificatesState() {
        const saved = localStorage.getItem('certificatesState');
        if (saved) {
            const state = JSON.parse(saved);
            Object.values(this.certificates).forEach(cert => {
                if (state[cert.id]) {
                    cert.unlocked = state[cert.id].unlocked;
                    cert.unlockDate = state[cert.id].unlockDate;
                }
            });
        }
    }

    dispatchCertificateUnlockedEvent(certificate) {
        const event = new CustomEvent('certificateUnlocked', {
            detail: { certificate }
        });
        document.dispatchEvent(event);
    }

    // Gerar certificado para impressão/compartilhamento
    generatePrintableCertificate(certificateId) {
        const certificate = this.certificates[certificateId];
        if (!certificate || !certificate.unlocked) return null;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Certificado - ${certificate.name}</title>
                <style>
                    body { 
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        text-align: center; 
                        padding: 40px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                    }
                    .certificate {
                        background: white;
                        color: #333;
                        padding: 40px;
                        border-radius: 20px;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                        max-width: 600px;
                        margin: 0 auto;
                    }
                    .certificate-badge {
                        font-size: 4rem;
                        margin-bottom: 20px;
                    }
                    .certificate-title {
                        font-size: 2.5rem;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    .certificate-name {
                        font-size: 1.8rem;
                        color: #667eea;
                        margin-bottom: 20px;
                    }
                    .certificate-description {
                        font-size: 1.2rem;
                        margin-bottom: 30px;
                    }
                    .certificate-level {
                        font-size: 1.5rem;
                        font-weight: bold;
                        color: #764ba2;
                    }
                    .certificate-date {
                        margin-top: 30px;
                        font-style: italic;
                    }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <div class="certificate-badge">${certificate.icon}</div>
                    <div class="certificate-title">Certificado de Conclusão</div>
                    <div class="certificate-name">${certificate.name}</div>
                    <div class="certificate-description">${certificate.description}</div>
                    <div class="certificate-level">Nível: ${certificate.level}</div>
                    <div class="certificate-date">
                        Concedido em ${certificate.unlockDate.toLocaleDateString()}
                    </div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
}

// Inicializar sistema de certificados
let certificateSystem;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.inventory && window.gameSystem) {
            certificateSystem = new CertificateSystem(window.inventory, window.gameSystem);
        }
    }, 3000);
});