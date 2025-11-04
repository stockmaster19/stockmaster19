// themes.js - Sistema de Gerenciamento de Temas
class ThemeManager {
    constructor() {
        this.themes = {
            light: {
                name: 'Light',
                colors: {
                    primary: '#007bff',
                    secondary: '#6c757d',
                    success: '#28a745',
                    danger: '#dc3545',
                    warning: '#ffc107',
                    info: '#17a2b8',
                    background: '#ffffff',
                    cardBg: '#ffffff',
                    text: '#212529',
                    textMuted: '#6c757d',
                    border: '#dee2e6',
                    shadow: 'rgba(0,0,0,0.1)',
                    'primary-rgb': '0, 123, 255'
                }
            },
            dark: {
                name: 'Dark',
                colors: {
                    primary: '#0d6efd',
                    secondary: '#6c757d',
                    success: '#198754',
                    danger: '#dc3545',
                    warning: '#ffc107',
                    info: '#0dcaf0',
                    background: '#1a1a1a',
                    cardBg: '#2d2d2d',
                    text: '#f8f9fa',
                    textMuted: '#adb5bd',
                    border: '#495057',
                    shadow: 'rgba(0,0,0,0.3)',
                    'primary-rgb': '13, 110, 253'
                }
            },
            professional: {
                name: 'Professional',
                colors: {
                    primary: '#2c3e50',
                    secondary: '#34495e',
                    success: '#27ae60',
                    danger: '#e74c3c',
                    warning: '#f39c12',
                    info: '#3498db',
                    background: '#ecf0f1',
                    cardBg: '#ffffff',
                    text: '#2c3e50',
                    textMuted: '#7f8c8d',
                    border: '#bdc3c7',
                    shadow: 'rgba(0,0,0,0.1)',
                    'primary-rgb': '44, 62, 80'
                }
            },
            modern: {
                name: 'Modern',
                colors: {
                    primary: '#e74c3c',
                    secondary: '#95a5a6',
                    success: '#2ecc71',
                    danger: '#e67e22',
                    warning: '#f1c40f',
                    info: '#9b59b6',
                    background: '#fdfefe',
                    cardBg: '#ffffff',
                    text: '#2c3e50',
                    textMuted: '#7f8c8d',
                    border: '#ecf0f1',
                    shadow: 'rgba(0,0,0,0.08)',
                    'primary-rgb': '231, 76, 60'
                }
            }
        };
        this.currentTheme = this.loadTheme();
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupEventListeners();
    }

    loadTheme() {
        return localStorage.getItem('selectedTheme') || 'light';
    }

    applyTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) {
            console.error('Tema não encontrado:', themeName);
            return;
        }

        const root = document.documentElement;
        
        // Aplicar variáveis CSS
        Object.entries(theme.colors).forEach(([key, value]) => {
            root.style.setProperty(`--${key}`, value);
        });

        // Atualizar atributo data-theme
        root.setAttribute('data-theme', themeName);
        
        // Salvar preferência
        localStorage.setItem('selectedTheme', themeName);
        this.currentTheme = themeName;
        
        // Atualizar seletor
        this.updateThemeSelector();
        
        // Notificar sistema
        this.notifyThemeChange(themeName);
    }

    setupEventListeners() {
        // Seletor de tema
        const themeSelector = document.getElementById('themeSelector');
        if (themeSelector) {
            themeSelector.addEventListener('change', (e) => {
                this.applyTheme(e.target.value);
            });
        }

        // Atalho de teclado (Ctrl+T)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 't') {
                e.preventDefault();
                this.cycleTheme();
            }
        });
    }

    updateThemeSelector() {
        const selector = document.getElementById('themeSelector');
        if (selector) {
            selector.value = this.currentTheme;
        }
    }

    cycleTheme() {
        const themeNames = Object.keys(this.themes);
        const currentIndex = themeNames.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themeNames.length;
        this.applyTheme(themeNames[nextIndex]);
        
        // Feedback visual
        this.showThemeToast(this.themes[themeNames[nextIndex]].name);
    }

    showThemeToast(themeName) {
        if (window.inventory) {
            window.inventory.showToast(`Tema alterado para: ${themeName}`, 'info');
        }
    }

    notifyThemeChange(themeName) {
        // Disparar evento personalizado para outros componentes
        const event = new CustomEvent('themeChanged', {
            detail: { theme: themeName, themeData: this.themes[themeName] }
        });
        document.dispatchEvent(event);
    }

    getCurrentTheme() {
        return this.themes[this.currentTheme];
    }

    // Método para componentes acessarem cores atuais
    getColor(colorName) {
        return this.themes[this.currentTheme].colors[colorName];
    }
}

// Inicializar gerenciador de temas
let themeManager;

document.addEventListener('DOMContentLoaded', function() {
    themeManager = new ThemeManager();
});