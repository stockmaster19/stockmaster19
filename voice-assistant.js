// voice-assistant.js - Sistema de Comandos por Voz
class VoiceAssistant {
    constructor(inventorySystem) {
        this.inventory = inventorySystem;
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.commands = this.setupCommands();
        this.init();
    }

    init() {
        this.setupSpeechRecognition();
        this.setupUI();
        this.loadVoicePreferences();
    }

    setupSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'pt-BR';

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateUI();
                this.speak("Estou ouvindo... Como posso ajudar?");
            };

            this.recognition.onresult = (event) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }

                if (finalTranscript) {
                    this.processCommand(finalTranscript.trim().toLowerCase());
                }

                this.updateInterimResult(interimTranscript);
            };

            this.recognition.onerror = (event) => {
                console.error('Erro no reconhecimento de voz:', event.error);
                this.isListening = false;
                this.updateUI();
                
                if (event.error === 'not-allowed') {
                    this.speak("Permissão de microfone não concedida.");
                }
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateUI();
            };
        } else {
            console.warn('Reconhecimento de voz não suportado neste navegador');
        }
    }

    setupCommands() {
        return {
            // Comandos de Navegação
            'dashboard': () => this.navigateTo('dashboard'),
            'produtos': () => this.navigateTo('products'),
            'relatórios': () => this.navigateTo('reports'),
            'insights': () => this.navigateTo('insights'),

            // Comandos de Ação
            'adicionar produto': () => this.openAddProduct(),
            'estoque baixo': () => this.showLowStock(),
            'em falta': () => this.showOutOfStock(),
            'exportar dados': () => this.exportData(),
            'fazer backup': () => this.createBackup(),

            // Comandos de Consulta
            'valor total': () => this.speakTotalValue(),
            'quantos produtos': () => this.speakProductCount(),
            'produto mais caro': () => this.speakMostExpensive(),
            'resumo': () => this.speakSummary(),

            // Comandos do Sistema
            'modo escuro': () => this.switchTheme('dark'),
            'modo claro': () => this.switchTheme('light'),
            'tema profissional': () => this.switchTheme('professional'),
            'parar de ouvir': () => this.stopListening(),
            'ajuda': () => this.showHelp()
        };
    }

    setupUI() {
        // Criar botão de voz na interface
        const voiceButton = document.createElement('button');
        voiceButton.id = 'voiceAssistantBtn';
        voiceButton.className = 'btn btn-outline-primary btn-premium voice-btn';
        voiceButton.innerHTML = '<i class="bi bi-mic"></i>';
        voiceButton.title = 'Assistente de Voz';
        
        voiceButton.addEventListener('click', () => {
            this.toggleListening();
        });

        // Adicionar ao navbar
        const navbarNav = document.querySelector('.navbar-nav');
        if (navbarNav) {
            const li = document.createElement('li');
            li.className = 'nav-item';
            li.appendChild(voiceButton);
            navbarNav.appendChild(li);
        }

        // Criar indicador de escuta
        this.createVoiceIndicator();
    }

    createVoiceIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'voiceIndicator';
        indicator.className = 'voice-indicator';
        indicator.innerHTML = `
            <div class="voice-pulse"></div>
            <div class="voice-text">Ouvindo...</div>
            <div class="voice-interim"></div>
        `;
        document.body.appendChild(indicator);
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (this.recognition) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Erro ao iniciar reconhecimento:', error);
                this.speak("Não consegui iniciar o reconhecimento de voz.");
            }
        } else {
            this.speak("Reconhecimento de voz não está disponível.");
        }
    }

    stopListening() {
        if (this.recognition) {
            this.recognition.stop();
        }
        this.isListening = false;
        this.updateUI();
    }

    processCommand(command) {
        console.log('Comando recebido:', command);
        
        let handled = false;

        // Verificar comandos exatos
        for (const [key, action] of Object.entries(this.commands)) {
            if (command.includes(key)) {
                action();
                handled = true;
                break;
            }
        }

        // Comandos inteligentes com processamento de linguagem natural
        if (!handled) {
            this.processNaturalLanguage(command);
        }

        this.updateInterimResult('');
    }

    processNaturalLanguage(command) {
        if (command.includes('quantos') && command.includes('produto')) {
            this.speakProductCount();
        } else if (command.includes('quanto vale') || command.includes('valor do estoque')) {
            this.speakTotalValue();
        } else if (command.includes('preciso repor') || command.includes('comprar mais')) {
            this.showRestockSuggestions();
        } else if (command.includes('como está') || command.includes('situação')) {
            this.speakSummary();
        } else {
            this.speak("Desculpe, não entendi o comando. Diga 'ajuda' para ver os comandos disponíveis.");
        }
    }

    // Ações dos comandos
    navigateTo(section) {
        const element = document.getElementById(section);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            this.speak(`Navegando para ${section}`);
        }
    }

    openAddProduct() {
        const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
        modal.show();
        this.speak("Abrindo formulário para adicionar produto");
    }

    showLowStock() {
        if (window.inventory) {
            window.inventory.filterProducts('low');
            this.speak("Mostrando produtos com estoque baixo");
        }
    }

    showOutOfStock() {
        if (window.inventory) {
            window.inventory.filterProducts('out');
            this.speak("Mostrando produtos em falta");
        }
    }

    exportData() {
        if (window.inventory) {
            window.inventory.exportData();
            this.speak("Exportando dados do sistema");
        }
    }

    createBackup() {
        if (window.inventory) {
            window.inventory.createBackup('Backup por comando de voz');
            this.speak("Criando backup dos dados");
        }
    }

    speakTotalValue() {
        const totalValue = this.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        this.speak(`O valor total do seu estoque é ${Math.round(totalValue)} reais`);
    }

    speakProductCount() {
        const count = this.inventory.products.length;
        this.speak(`Você tem ${count} produtos cadastrados no sistema`);
    }

    speakMostExpensive() {
        if (this.inventory.products.length === 0) {
            this.speak("Não há produtos cadastrados");
            return;
        }

        const mostExpensive = this.inventory.products.reduce((max, p) => 
            p.price > max.price ? p : max, this.inventory.products[0]
        );
        
        this.speak(`O produto mais caro é ${mostExpensive.name} custando ${Math.round(mostExpensive.price)} reais`);
    }

    speakSummary() {
        const totalProducts = this.inventory.products.length;
        const totalValue = this.inventory.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const lowStock = this.inventory.products.filter(p => p.quantity <= p.minStock && p.quantity > 0).length;
        const outOfStock = this.inventory.products.filter(p => p.quantity === 0).length;

        let message = `Resumo do estoque: ${totalProducts} produtos, valor total de ${Math.round(totalValue)} reais. `;
        
        if (outOfStock > 0) {
            message += ` Atenção: ${outOfStock} produtos em falta. `;
        }
        
        if (lowStock > 0) {
            message += ` ${lowStock} produtos com estoque baixo. `;
        }

        if (outOfStock === 0 && lowStock === 0) {
            message += " Todos os produtos estão com estoque adequado. ";
        }

        this.speak(message);
    }

    showRestockSuggestions() {
        const lowStock = this.inventory.products.filter(p => p.quantity <= p.minStock && p.quantity > 0);
        const outOfStock = this.inventory.products.filter(p => p.quantity === 0);

        if (outOfStock.length > 0) {
            this.speak(`Você tem ${outOfStock.length} produtos em falta que precisam de reposição urgente`);
        } else if (lowStock.length > 0) {
            this.speak(`Você tem ${lowStock.length} produtos com estoque baixo que precisam de atenção`);
        } else {
            this.speak("Todos os produtos estão com estoque adequado no momento");
        }
    }

    switchTheme(theme) {
        if (window.themeManager) {
            window.themeManager.applyTheme(theme);
            this.speak(`Alterando para tema ${theme}`);
        }
    }

    showHelp() {
        const commandsList = [
            "Dashboard, Produtos, Relatórios, Insights - para navegar",
            "Adicionar produto - para cadastrar novo item",
            "Estoque baixo, Em falta - para filtrar produtos",
            "Valor total, Quantos produtos - para consultas",
            "Modo escuro, Modo claro - para mudar tema",
            "Exportar dados, Fazer backup - para operações",
            "Parar de ouvir - para desativar o assistente"
        ];

        this.speak("Comandos disponíveis: " + commandsList.join('. '));
    }

    // Sistema de síntese de voz
    speak(text) {
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;

        // Usar voz feminina se disponível
        const voices = this.synthesis.getVoices();
        const portugueseVoice = voices.find(voice => 
            voice.lang.includes('pt') && voice.name.includes('Female')
        ) || voices.find(voice => voice.lang.includes('pt'));

        if (portugueseVoice) {
            utterance.voice = portugueseVoice;
        }

        utterance.onstart = () => {
            document.getElementById('voiceIndicator')?.classList.add('speaking');
        };

        utterance.onend = () => {
            document.getElementById('voiceIndicator')?.classList.remove('speaking');
        };

        this.synthesis.speak(utterance);
    }

    updateUI() {
        const button = document.getElementById('voiceAssistantBtn');
        const indicator = document.getElementById('voiceIndicator');

        if (button) {
            if (this.isListening) {
                button.classList.add('listening');
                button.innerHTML = '<i class="bi bi-mic-fill"></i>';
            } else {
                button.classList.remove('listening');
                button.innerHTML = '<i class="bi bi-mic"></i>';
            }
        }

        if (indicator) {
            indicator.style.display = this.isListening ? 'flex' : 'none';
        }
    }

    updateInterimResult(text) {
        const interimElement = document.querySelector('.voice-interim');
        if (interimElement) {
            interimElement.textContent = text;
        }
    }

    loadVoicePreferences() {
        const prefs = JSON.parse(localStorage.getItem('voicePreferences')) || {};
        this.voiceRate = prefs.rate || 1.0;
        this.voicePitch = prefs.pitch || 1.0;
        this.voiceVolume = prefs.volume || 0.8;
    }

    saveVoicePreferences() {
        const prefs = {
            rate: this.voiceRate,
            pitch: this.voicePitch,
            volume: this.voiceVolume
        };
        localStorage.setItem('voicePreferences', JSON.stringify(prefs));
    }

    // Configurações de voz
    setVoiceRate(rate) {
        this.voiceRate = Math.max(0.5, Math.min(2.0, rate));
        this.saveVoicePreferences();
    }

    setVoicePitch(pitch) {
        this.voicePitch = Math.max(0.5, Math.min(2.0, pitch));
        this.saveVoicePreferences();
    }

    setVoiceVolume(volume) {
        this.voiceVolume = Math.max(0.1, Math.min(1.0, volume));
        this.saveVoicePreferences();
    }
}

// Inicializar assistente de voz
let voiceAssistant;

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.inventory) {
            voiceAssistant = new VoiceAssistant(window.inventory);
        }
    }, 3000);
});