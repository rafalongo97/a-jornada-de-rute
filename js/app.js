/**
 * A Jornada de Rute - Core JavaScript
 * Implementação de eventos do Pixel da Meta e comportamentos da página.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Enviar eventos iniciais do Pixel (PageView e ViewContent)
    trackPixelEvent('PageView');
    trackPixelEvent('ViewContent', {
        content_name: 'A Jornada de Rute - Página de Vendas',
        content_category: 'Ebook / Desenvolvimento Pessoal Religioso'
    });

    // 2. Rastreamento de Scroll Profundo (50% da página)
    setupScrollTracking();

    // 3. Temporizador da Oferta (Seção 9)
    setupTimer(15 * 60); // 15 minutos em segundos

    // 4. Inicializar FAQ Acordeão
    setupFaq();

    // 5. Inicializar Carrossel (Seção 7)
    setupCarousel();

    // 6. Listeners para os botões de compra (AddToCart e InitiateCheckout)
    setupPurchaseButtons();
});

/**
 * Envia evento para o Pixel da Meta e gera log no console para depuração
 * @param {string} eventName Nome do evento (ex: PageView, ViewContent, AddToCart)
 * @param {Object} [customData] Dados adicionais personalizados
 */
function trackPixelEvent(eventName, customData = {}) {
    // Adiciona URL de origem nos metadados para conformidade técnica
    const eventData = {
        event_source_url: window.location.href,
        ...customData
    };

    // Tenta disparar o Pixel da Meta se estiver carregado
    if (typeof fbq === 'function') {
        fbq('track', eventName, eventData);
        console.log(`[Meta Pixel] Evento disparado com sucesso: ${eventName}`, eventData);
    } else {
        console.warn(`[Meta Pixel - Simulação] Evento ${eventName} não enviado (fbq não inicializado). Dados:`, eventData);
    }
}

/**
 * Configura o rastreamento de scroll profundo (50% da página)
 */
function setupScrollTracking() {
    let scroll50Triggered = false;

    window.addEventListener('scroll', () => {
        if (scroll50Triggered) return;

        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercentage = (scrollTop / scrollHeight) * 100;

        if (scrollPercentage >= 50) {
            scroll50Triggered = true;
            // Rastrear evento personalizado conforme regras de conversão
            trackPixelEvent('ScrollProfundo', {
                scroll_depth: '50%'
            });
        }
    });
}

/**
 * Gerenciamento do temporizador regressivo de 15 minutos
 * @param {number} durationInSeconds Duração em segundos
 */
function setupTimer(durationInSeconds) {
    const timerDisplay = document.getElementById('countdown-timer');
    if (!timerDisplay) return;

    let timeRemaining = durationInSeconds;

    // Tenta carregar do sessionStorage para manter consistência ao recarregar a página
    const savedTime = sessionStorage.getItem('timer_remaining');
    if (savedTime) {
        timeRemaining = parseInt(savedTime, 10);
    }

    const interval = setInterval(() => {
        if (timeRemaining <= 0) {
            // Reinicia para gerar urgência contínua se expirar
            timeRemaining = durationInSeconds;
        }

        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;

        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        timeRemaining--;
        sessionStorage.setItem('timer_remaining', timeRemaining);
    }, 1000);
}

/**
 * Inicialização e comportamento interativo do FAQ
 */
function setupFaq() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Fecha todos os FAQs ativos antes de abrir o atual (efeito acordeão limpo)
            faqItems.forEach(i => i.classList.remove('active'));
            
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

/**
 * Inicialização e comportamento interativo do Carrossel de exemplos
 */
function setupCarousel() {
    const track = document.querySelector('.carousel-track');
    const slides = Array.from(document.querySelectorAll('.carousel-slide'));
    const nextBtn = document.querySelector('.carousel-button.next');
    const prevBtn = document.querySelector('.carousel-button.prev');
    const dotsNav = document.querySelector('.carousel-nav');

    if (!track || slides.length === 0) return;

    let currentSlideIndex = 0;

    // Criar indicadores de pontos (dots)
    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        if (index === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Slide ${index + 1}`);
        dotsNav.appendChild(dot);
    });

    const dots = Array.from(dotsNav.querySelectorAll('.carousel-dot'));

    const updateCarousel = (index) => {
        // Mover o track baseado no slide index
        track.style.transform = `translateX(-${index * 100}%)`;
        
        // Atualizar dots
        dots.forEach(dot => dot.classList.remove('active'));
        dots[index].classList.add('active');
        
        currentSlideIndex = index;
    };

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            let nextIndex = currentSlideIndex + 1;
            if (nextIndex >= slides.length) nextIndex = 0; // Loop de volta ao início
            updateCarousel(nextIndex);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            let prevIndex = currentSlideIndex - 1;
            if (prevIndex < 0) prevIndex = slides.length - 1; // Loop para o final
            updateCarousel(prevIndex);
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            updateCarousel(index);
        });
    });
}

/**
 * Gerencia o clique nos botões de compra e dispara os eventos Meta Pixel
 */
function setupPurchaseButtons() {
    const planBasicBtn = document.getElementById('btn-purchase-basic');
    const planPremiumBtn = document.getElementById('btn-purchase-premium');
    const popupBasicBtn = document.getElementById('popup-btn-basic');
    const popupPremiumBtn = document.getElementById('popup-btn-premium');

    // Ao clicar no botão do plano básico da tabela de ofertas
    if (planBasicBtn) {
        planBasicBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Disparar AddToCart para o básico
            trackPixelEvent('AddToCart', {
                content_ids: ['basic_journey'],
                content_name: 'A Jornada de Rute - Plano Básico',
                value: 10.00,
                currency: 'BRL'
            });

            // Exibir o popup do Upsell (Seção 10)
            openUpsellPopup();
        });
    }

    // Ao clicar no botão do plano premium da tabela de ofertas
    if (planPremiumBtn) {
        planPremiumBtn.addEventListener('click', (e) => {
            // Disparar AddToCart e InitiateCheckout, depois segue para o checkout
            trackPixelEvent('AddToCart', {
                content_ids: ['premium_journey'],
                content_name: 'A Jornada de Rute - Plano Premium',
                value: 29.90,
                currency: 'BRL'
            });
            trackPixelEvent('InitiateCheckout', {
                content_ids: ['premium_journey'],
                content_name: 'A Jornada de Rute - Plano Premium',
                value: 29.90,
                currency: 'BRL'
            });
        });
    }

    // Lógica interna do Popup
    if (popupBasicBtn) {
        popupBasicBtn.addEventListener('click', () => {
            // Se recusar o Premium e decidir ir com o Básico
            trackPixelEvent('InitiateCheckout', {
                content_ids: ['basic_journey'],
                content_name: 'A Jornada de Rute - Plano Básico',
                value: 10.00,
                currency: 'BRL'
            });
            closeUpsellPopup();
        });
    }

    if (popupPremiumBtn) {
        popupPremiumBtn.addEventListener('click', () => {
            // Se aceitar o Premium com desconto no popup
            trackPixelEvent('AddToCart', {
                content_ids: ['premium_journey_discount'],
                content_name: 'A Jornada de Rute - Plano Premium com Desconto',
                value: 14.95,
                currency: 'BRL'
            });
            trackPixelEvent('InitiateCheckout', {
                content_ids: ['premium_journey_discount'],
                content_name: 'A Jornada de Rute - Plano Premium com Desconto',
                value: 14.95,
                currency: 'BRL'
            });
            closeUpsellPopup();
        });
    }
}

/**
 * Abre o modal de Upsell do Plano Premium com desconto
 */
function openUpsellPopup() {
    const popup = document.getElementById('upsell-popup');
    if (popup) {
        popup.classList.add('active');
        document.body.style.overflow = 'hidden'; // Impede rolagem ao fundo do modal
    }
}

/**
 * Fecha o modal de Upsell
 */
function closeUpsellPopup() {
    const popup = document.getElementById('upsell-popup');
    if (popup) {
        popup.classList.remove('active');
        document.body.style.overflow = 'auto'; // Restaura a rolagem do body
    }
}
