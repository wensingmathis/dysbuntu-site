/* Dysbuntu Accessibility & Customization Engine */
document.addEventListener('DOMContentLoaded', () => {
    // Inject accessibility widget HTML if not present
    if (!document.getElementById('dysbuntu-a11y-widget')) {
        createAccessibilityWidget();
    }

    loadPreferences();
    setupEventListeners();
});

function createAccessibilityWidget() {
    const widget = document.createElement('div');
    widget.id = 'dysbuntu-a11y-widget';
    widget.innerHTML = `
        <!--
        From Uiverse.io by abrahamcalsin - https://uiverse.io/abrahamcalsin/sour-donkey-65
        MIT License, Copyright (c) abrahamcalsin (Abraham Calsin)
        -->
        <button id="a11y-float-btn" type="button" aria-label="Ouvrir le panneau d'accessibilité" aria-controls="a11y-panel" aria-expanded="false" title="Accessibilité et personnalisation">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>Accessibilité</span>
        </button>
        <div id="a11y-panel" class="hidden" role="dialog" aria-modal="true" aria-label="Panneau d'accessibilité">
            <div class="flex justify-between items-center mb-4 border-b pb-2">
                <h3 class="font-bold text-lg text-purple-900 flex items-center gap-2">
                    <svg aria-hidden="true" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
                    </svg>
                    Accessibilité & Confort
                </h3>
                <button id="a11y-close" class="text-gray-500 hover:text-gray-800 text-xl font-bold px-2" aria-label="Fermer">×</button>
            </div>
            
            <div class="space-y-4 text-sm">
                <!-- Police d'écriture -->
                <div>
                    <label class="block font-semibold mb-1 text-gray-700">Police d'écriture :</label>
                    <div class="grid grid-cols-2 gap-2">
                        <button class="a11y-btn font-option py-2 px-3 rounded border text-center transition" data-font="default">Standard</button>
                        <button class="a11y-btn font-option py-2 px-3 rounded border text-center transition" data-font="opendyslexic" style="font-family: 'OpenDyslexic', sans-serif;">OpenDyslexic</button>
                    </div>
                </div>

                <!-- Taille du texte -->
                <div>
                    <label class="block font-semibold mb-1 text-gray-700">Taille du texte :</label>
                    <div class="grid grid-cols-3 gap-2">
                        <button class="a11y-btn size-option py-1 px-2 rounded border text-center transition" data-size="normal">Normal</button>
                        <button class="a11y-btn size-option py-1 px-2 rounded border text-center transition" data-size="large">Grand</button>
                        <button class="a11y-btn size-option py-1 px-2 rounded border text-center transition" data-size="xlarge">Très grand</button>
                    </div>
                </div>

                <!-- Espacement des lignes -->
                <div>
                    <label class="block font-semibold mb-1 text-gray-700">Espacement des lignes :</label>
                    <div class="grid grid-cols-3 gap-2">
                        <button class="a11y-btn space-option py-1 px-2 rounded border text-center transition" data-space="normal">Normal</button>
                        <button class="a11y-btn space-option py-1 px-2 rounded border text-center transition" data-space="relaxed">Large</button>
                        <button class="a11y-btn space-option py-1 px-2 rounded border text-center transition" data-space="loose">Très large</button>
                    </div>
                </div>

                <!-- Contraste -->
                <div>
                    <label class="block font-semibold mb-1 text-gray-700">Mode d'affichage :</label>
                    <div class="grid grid-cols-2 gap-2">
                        <button class="a11y-btn contrast-option py-2 px-2 rounded border text-center transition" data-contrast="standard">Standard</button>
                        <button class="a11y-btn contrast-option py-2 px-2 rounded border text-center transition bg-gray-900 text-yellow-300 border-yellow-400" data-contrast="high">Fort contraste</button>
                    </div>
                </div>

                <!-- Réinitialiser -->
                <div class="pt-2">
                    <button id="a11y-reset" class="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded transition text-xs">
                        Réinitialiser les réglages
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(widget);

    // Add styles for the widget
    const style = document.createElement('style');
    style.innerHTML = `
        #dysbuntu-a11y-widget {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 9999;
            font-family: inherit;
        }
        /*
        From Uiverse.io by abrahamcalsin - https://uiverse.io/abrahamcalsin/sour-donkey-65
        MIT License, Copyright (c) abrahamcalsin (Abraham Calsin)
        */
        #a11y-float-btn {
            position: relative;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 5px;
            background: #5E2750;
            color: white;
            font-family: inherit;
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.2);
            overflow: hidden;
            cursor: pointer;
            border: none;
            padding: 0;
            transition: all 0.4s ease-in-out;
        }
        #a11y-float-btn::after {
            content: "";
            position: absolute;
            right: 0;
            width: 0;
            height: 100%;
            background: #E95420;
            transition: all 0.4s ease-in-out;
        }
        #a11y-float-btn:hover::after {
            right: auto;
            left: 0;
            width: 100%;
        }
        #a11y-float-btn > svg {
            position: relative;
            z-index: 20;
            width: 24px;
            height: 24px;
            flex: none;
        }
        #a11y-float-btn > span {
            display: none;
            z-index: 20;
            width: 100%;
            padding: 18px 25px;
            color: #fff;
            font-size: 1.125em;
            font-weight: 700;
            letter-spacing: 0.3em;
            text-align: center;
            text-decoration: none;
            transition: all 0.3s ease-in-out;
        }
        #a11y-float-btn:hover > span {
            color: #2C1226;
            animation: a11y-scale-up 0.3s ease-in-out;
        }
        #a11y-float-btn:focus-visible {
            outline: 3px solid #E95420;
            outline-offset: 3px;
        }
        @media (max-width: 767px) {
            #a11y-float-btn {
                padding: 12px;
            }
        }
        @media (min-width: 768px) {
            #a11y-float-btn > span {
                display: inline-block;
            }
        }
        @keyframes a11y-scale-up {
            0%, 100% {
                transform: scale(1);
            }
            50% {
                transform: scale(0.95);
            }
        }
        #a11y-panel {
            position: absolute;
            bottom: 60px;
            right: 0;
            width: 320px;
            background: white;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            border: 2px solid #E5E7EB;
            padding: 20px;
            animation: fadeIn 0.2s ease-out;
        }
        .a11y-btn {
            background: #F3F4F6;
            color: #374151;
            border-color: #D1D5DB;
        }
        .a11y-btn.active {
            background: #6D28D9 !important;
            color: white !important;
            border-color: #5B21B6 !important;
            font-weight: bold;
        }
        /* Applied accessibility classes */
        body.font-opendyslexic, body.font-opendyslexic * {
            font-family: 'OpenDyslexic', sans-serif !important;
        }
        body.text-size-large {
            font-size: 1.125rem !important;
        }
        body.text-size-xlarge {
            font-size: 1.25rem !important;
        }
        body.space-relaxed {
            line-height: 1.8 !important;
        }
        body.space-loose {
            line-height: 2.1 !important;
        }
        body.contrast-high {
            background-color: #000000 !important;
            color: #FFFF00 !important;
        }
        body.contrast-high header, body.contrast-high footer, body.contrast-high nav, body.contrast-high .bg-white, body.contrast-high .bg-gray-50, body.contrast-high .bg-gray-100 {
            background-color: #111111 !important;
            color: #FFFF00 !important;
            border-color: #FFFF00 !important;
        }
        body.contrast-high a, body.contrast-high h1, body.contrast-high h2, body.contrast-high h3, body.contrast-high p, body.contrast-high span {
            color: #FFFF00 !important;
        }
        body.contrast-high button {
            background-color: #222222 !important;
            color: #FFFF00 !important;
            border: 2px solid #FFFF00 !important;
        }
    `;
    document.head.appendChild(style);
}

function setupEventListeners() {
    document.querySelectorAll('.dysbuntu-cir-tabs__r').forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.checked) {
                window.location.href = radio.dataset.href;
            }
        });
    });

    const floatBtn = document.getElementById('a11y-float-btn');
    const panel = document.getElementById('a11y-panel');
    const closeBtn = document.getElementById('a11y-close');
    const resetBtn = document.getElementById('a11y-reset');
    const setPanelOpen = (isOpen) => {
        panel.classList.toggle('hidden', !isOpen);
        floatBtn.setAttribute('aria-expanded', String(isOpen));
        floatBtn.setAttribute('aria-label', isOpen ? 'Fermer le panneau d’accessibilité' : 'Ouvrir le panneau d’accessibilité');
    };

    floatBtn.addEventListener('click', () => {
        setPanelOpen(panel.classList.contains('hidden'));
        if (!panel.classList.contains('hidden')) {
            closeBtn.focus();
        }
    });

    closeBtn.addEventListener('click', () => {
        setPanelOpen(false);
        floatBtn.focus();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        const widget = document.getElementById('dysbuntu-a11y-widget');
        if (!widget.contains(e.target)) {
            setPanelOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !panel.classList.contains('hidden')) {
            setPanelOpen(false);
            floatBtn.focus();
        }
    });

    // Font options
    document.querySelectorAll('.font-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const font = btn.getAttribute('data-font');
            setFont(font);
            updateActiveButtons('.font-option', btn);
        });
    });

    // Size options
    document.querySelectorAll('.size-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const size = btn.getAttribute('data-size');
            setTextSize(size);
            updateActiveButtons('.size-option', btn);
        });
    });

    // Space options
    document.querySelectorAll('.space-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const space = btn.getAttribute('data-space');
            setLineSpace(space);
            updateActiveButtons('.space-option', btn);
        });
    });

    // Contrast options
    document.querySelectorAll('.contrast-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const contrast = btn.getAttribute('data-contrast');
            setContrast(contrast);
            updateActiveButtons('.contrast-option', btn);
        });
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        localStorage.removeItem('dysbuntu_a11y');
        location.reload();
    });
}

function updateActiveButtons(selector, activeBtn) {
    document.querySelectorAll(selector).forEach(b => b.classList.remove('active'));
    activeBtn.classList.add('active');
}

function setFont(font) {
    document.body.classList.remove('font-opendyslexic');
    if (font === 'opendyslexic') {
        document.body.classList.add('font-opendyslexic');
    }
    savePref('font', font);
}

function setTextSize(size) {
    document.body.classList.remove('text-size-large', 'text-size-xlarge');
    if (size === 'large') document.body.classList.add('text-size-large');
    if (size === 'xlarge') document.body.classList.add('text-size-xlarge');
    savePref('size', size);
}

function setLineSpace(space) {
    document.body.classList.remove('space-relaxed', 'space-loose');
    if (space === 'relaxed') document.body.classList.add('space-relaxed');
    if (space === 'loose') document.body.classList.add('space-loose');
    savePref('space', space);
}

function setContrast(contrast) {
    document.body.classList.remove('contrast-high');
    if (contrast === 'high') document.body.classList.add('contrast-high');
    savePref('contrast', contrast);
}

function savePref(key, value) {
    let prefs = JSON.parse(localStorage.getItem('dysbuntu_a11y') || '{}');
    prefs[key] = value;
    localStorage.setItem('dysbuntu_a11y', JSON.stringify(prefs));
}

function loadPreferences() {
    let prefs = JSON.parse(localStorage.getItem('dysbuntu_a11y') || '{}');
    
    if (prefs.font) {
        setFont(prefs.font);
        const btn = document.querySelector(`.font-option[data-font="${prefs.font}"]`);
        if (btn) btn.classList.add('active');
    } else {
        const btn = document.querySelector(`.font-option[data-font="default"]`);
        if (btn) btn.classList.add('active');
    }

    if (prefs.size) {
        setTextSize(prefs.size);
        const btn = document.querySelector(`.size-option[data-size="${prefs.size}"]`);
        if (btn) btn.classList.add('active');
    } else {
        const btn = document.querySelector(`.size-option[data-size="normal"]`);
        if (btn) btn.classList.add('active');
    }

    if (prefs.space) {
        setLineSpace(prefs.space);
        const btn = document.querySelector(`.space-option[data-space="${prefs.space}"]`);
        if (btn) btn.classList.add('active');
    } else {
        const btn = document.querySelector(`.space-option[data-space="normal"]`);
        if (btn) btn.classList.add('active');
    }

    if (prefs.contrast) {
        setContrast(prefs.contrast);
        const btn = document.querySelector(`.contrast-option[data-contrast="${prefs.contrast}"]`);
        if (btn) btn.classList.add('active');
    } else {
        const btn = document.querySelector(`.contrast-option[data-contrast="standard"]`);
        if (btn) btn.classList.add('active');
    }

}
