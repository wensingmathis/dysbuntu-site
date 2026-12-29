/* Dysbuntu — Interfaces des démonstrations NumDys & Clavia.
 * Dépend de assets/js/numdys-web.js et assets/js/clavia-web.js. */
(function () {
    'use strict';

    function initCalculator() {
        const display = document.getElementById('numdys-display');
        const keys = document.getElementById('numdys-keys');
        const history = document.getElementById('numdys-history');
        const degreeToggle = document.getElementById('numdys-degree');
        if (!display || !keys) return;

        const rows = [
            [['sin', 'function'], ['cos', 'function'], ['tan', 'function'], ['(', 'function'], [')', 'function']],
            [['ln', 'function'], ['log', 'function'], ['√', 'function'], ['^', 'operator'], ['π', 'function']],
            [['7', 'number'], ['8', 'number'], ['9', 'number'], ['÷', 'operator'], ['C', 'clear']],
            [['4', 'number'], ['5', 'number'], ['6', 'number'], ['×', 'operator'], ['⌫', 'clear']],
            [['1', 'number'], ['2', 'number'], ['3', 'number'], ['-', 'operator'], ['Ans', 'function']],
            [['0', 'number'], [',', 'number'], ['e', 'function'], ['+', 'operator'], ['=', 'equals']]
        ];
        const tokens = { sin: 'sin(', cos: 'cos(', tan: 'tan(', ln: 'ln(', log: 'log(', '√': 'sqrt(', 'π': 'pi' };
        const labels = { '⌫': 'Effacer le dernier caractère', C: 'Tout effacer' };
        let lastAnswer = 0;

        rows.forEach(row => row.forEach(([label, kind]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.className = 'dysbuntu-demo-key dysbuntu-demo-key--' + kind;
            button.setAttribute('aria-label', labels[label] || label);
            button.addEventListener('click', () => onKey(label));
            keys.appendChild(button);
        }));

        function onKey(label) {
            if (label === 'C') {
                display.value = '';
            } else if (label === '⌫') {
                display.value = display.value.slice(0, -1);
            } else if (label === '=') {
                compute();
                return;
            } else if (label === 'Ans') {
                insert('(' + NumDysWeb.formatResult(lastAnswer) + ')');
                return;
            } else {
                insert(tokens[label] || label);
                return;
            }
            display.focus();
        }

        function insert(text) {
            if (display.value.length + text.length > 256) return;
            const start = display.selectionStart;
            const end = display.selectionEnd;
            display.value = display.value.slice(0, start) + text + display.value.slice(end);
            display.selectionStart = display.selectionEnd = start + text.length;
            display.focus();
        }

        function addHistory(expression, result, isError) {
            const item = document.createElement('div');
            item.className = 'dysbuntu-demo-history-item';
            const expr = document.createElement('div');
            expr.className = 'dysbuntu-demo-history-expression';
            expr.textContent = expression + ' =';
            const res = document.createElement('div');
            res.className = 'dysbuntu-demo-history-result' + (isError ? ' dysbuntu-demo-history-result--error' : '');
            res.textContent = result;
            item.appendChild(expr);
            item.appendChild(res);
            history.prepend(item);
            while (history.children.length > 100) {
                history.removeChild(history.lastChild);
            }
        }

        function compute() {
            const expression = display.value;
            if (!expression.trim()) return;
            try {
                const value = NumDysWeb.evaluate(expression, { degreeMode: degreeToggle && degreeToggle.checked });
                const result = NumDysWeb.formatResult(value);
                lastAnswer = value;
                addHistory(expression, result, false);
                display.value = result;
            } catch (error) {
                addHistory(expression, error.message, true);
            }
        }

        display.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                compute();
            }
        });
    }

    function initEquations() {
        const form = document.getElementById('numdys-equations-form');
        if (!form) return;
        const degreeRadios = form.querySelectorAll('input[name="numdys-degree-eq"]');
        const fieldC = document.getElementById('numdys-eq-c-field');
        const result = document.getElementById('numdys-eq-result');

        function updateFields() {
            const quadratic = form.querySelector('input[name="numdys-degree-eq"]:checked').value === '2';
            fieldC.classList.toggle('hidden', !quadratic);
            result.textContent = '';
        }

        degreeRadios.forEach(radio => radio.addEventListener('change', updateFields));
        updateFields();

        form.addEventListener('submit', event => {
            event.preventDefault();
            const quadratic = form.querySelector('input[name="numdys-degree-eq"]:checked').value === '2';
            try {
                const a = NumDysWeb.parseNumber(document.getElementById('numdys-eq-a').value, 'a');
                const b = NumDysWeb.parseNumber(document.getElementById('numdys-eq-b').value, 'b');
                if (quadratic) {
                    const c = NumDysWeb.parseNumber(document.getElementById('numdys-eq-c').value, 'c');
                    result.textContent = NumDysWeb.solutionText(NumDysWeb.solveQuadratic(a, b, c));
                } else {
                    result.textContent = NumDysWeb.solutionText(NumDysWeb.solveLinear(a, b));
                }
            } catch (error) {
                result.textContent = error.message;
            }
        });
    }

    function initClavia() {
        const root = document.getElementById('clavia-demo');
        if (!root) return;
        const lessonsList = document.getElementById('clavia-lessons');
        const target = document.getElementById('clavia-target');
        const input = document.getElementById('clavia-input');
        const progress = document.getElementById('clavia-progress');
        const metrics = document.getElementById('clavia-metrics');
        const feedback = document.getElementById('clavia-feedback');
        const restart = document.getElementById('clavia-restart');
        const next = document.getElementById('clavia-next');
        const totalXp = document.getElementById('clavia-total-xp');
        const level = document.getElementById('clavia-level');
        const STORAGE_KEY = 'dysbuntu-clavia-demo-v1';

        let state = loadProgress();
        let currentLesson = null;
        let promptIndex = 0;
        let entered = '';
        let startTime = 0;
        let finished = false;

        function loadProgress() {
            try {
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
                if (saved && Number.isInteger(saved.xp) && saved.xp >= 0) {
                    return { xp: saved.xp, best: saved.best || {} };
                }
            } catch (error) { /* progression locale indisponible */ }
            return { xp: 0, best: {} };
        }

        function saveProgress() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (error) { /* stockage local indisponible */ }
        }

        function renderProgress() {
            totalXp.textContent = state.xp;
            level.textContent = ClaviaWeb.levelFromXp(state.xp);
        }

        function renderLessons() {
            lessonsList.textContent = '';
            ClaviaWeb.LESSONS.forEach(lesson => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'dysbuntu-demo-lesson';
                button.setAttribute('aria-pressed', String(currentLesson === lesson));
                const title = document.createElement('span');
                title.className = 'block font-bold text-[#111111]';
                title.textContent = 'Leçon ' + lesson.id + ' — ' + lesson.title;
                const meta = document.createElement('span');
                meta.className = 'block text-xs text-gray-500 mt-1';
                meta.textContent = lesson.kind + ' · objectif ' + lesson.targetCpm + ' car./min'
                    + (state.best[lesson.id] ? ' · ' + '★'.repeat(state.best[lesson.id]) : '');
                button.appendChild(title);
                button.appendChild(meta);
                button.addEventListener('click', () => selectLesson(lesson));
                lessonsList.appendChild(button);
            });
        }

        function selectLesson(lesson) {
            currentLesson = lesson;
            promptIndex = 0;
            renderLessons();
            loadPrompt();
        }

        function loadPrompt() {
            if (!currentLesson) return;
            entered = '';
            finished = false;
            input.value = '';
            input.disabled = false;
            feedback.textContent = currentLesson.description;
            next.classList.add('hidden');
            restart.classList.remove('hidden');
            renderTarget();
            updateProgressLabel();
            startTime = performance.now();
            input.focus();
        }

        function updateProgressLabel() {
            const total = currentLesson.prompts.length;
            progress.textContent = currentLesson.title + ' — ' + (promptIndex + 1) + '/' + total;
        }

        function renderTarget() {
            const wanted = currentLesson.prompts[promptIndex];
            target.textContent = '';
            for (let i = 0; i < wanted.length; i += 1) {
                const span = document.createElement('span');
                span.textContent = wanted[i];
                let cls = 'dysbuntu-demo-char--pending';
                if (i < entered.length) {
                    cls = ClaviaWeb.sameCharacter(entered[i], wanted[i])
                        ? 'dysbuntu-demo-char--correct'
                        : 'dysbuntu-demo-char--error';
                } else if (i === entered.length && !finished) {
                    cls = 'dysbuntu-demo-char--current';
                }
                span.className = cls;
                target.appendChild(span);
            }
        }

        function onInput() {
            if (finished || !currentLesson) return;
            const wanted = currentLesson.prompts[promptIndex];
            entered = input.value;
            renderTarget();
            if (ClaviaWeb.matchesTarget(wanted, entered)) {
                finishPrompt(wanted);
            }
        }

        function finishPrompt(wanted) {
            finished = true;
            input.disabled = true;
            const elapsed = (performance.now() - startTime) / 1000;
            const attempts = entered.length;
            const errors = ClaviaWeb.errorPositions(wanted, entered).size;
            const correctChars = attempts - errors;
            const result = ClaviaWeb.computeMetrics(correctChars, attempts, errors, elapsed, currentLesson.targetCpm);
            state.xp += result.xp;
            state.best[currentLesson.id] = Math.max(state.best[currentLesson.id] || 0, result.stars);
            saveProgress();
            renderProgress();
            renderLessons();
            renderTarget();
            feedback.textContent = 'Bravo ! Précision ' + result.accuracy + ' % · ' + result.cpm + ' car./min'
                + ' · +' + result.xp + ' XP · ' + '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
            metrics.textContent = '';
            next.classList.remove('hidden');
            next.focus();
        }

        input.addEventListener('input', onInput);
        restart.addEventListener('click', loadPrompt);
        next.addEventListener('click', () => {
            promptIndex += 1;
            if (promptIndex >= currentLesson.prompts.length) {
                promptIndex = 0;
                feedback.textContent = 'Parcours de la leçon terminé ! Vous pouvez la refaire à votre rythme.';
                entered = '';
                finished = true;
                input.value = '';
                input.disabled = true;
                target.textContent = '';
                progress.textContent = currentLesson.title + ' — terminé';
                next.classList.add('hidden');
                restart.classList.remove('hidden');
                return;
            }
            loadPrompt();
        });

        renderProgress();
        renderLessons();
        feedback.textContent = 'Choisissez une leçon pour commencer. Tout reste dans votre navigateur.';
    }

    document.addEventListener('DOMContentLoaded', () => {
        initCalculator();
        initEquations();
        initClavia();
    });
}());
