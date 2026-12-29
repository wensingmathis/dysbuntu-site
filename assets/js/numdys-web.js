/* NumDys — version web de démonstration.
 * Portage JavaScript du moteur safe_eval.py et math_models.py de NumDys (GPL-3.0).
 * Analyseur à descente récursive : aucun eval(), mêmes limites que l'original. */
(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        root.NumDysWeb = api;
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const MAX_EXPRESSION_LENGTH = 256;
    const MAX_ABS_VALUE = 1e100;
    const MAX_EXPONENT = 100;

    class ExpressionError extends Error {
        constructor(message) {
            super(message);
            this.name = 'ExpressionError';
        }
    }

    function checkedNumber(value, name) {
        const label = name || 'Nombre';
        const number = Number(value);
        if (typeof value === 'boolean' || value === null || (typeof value === 'string' && value.trim() === '') || !Number.isFinite(number) || Math.abs(number) > MAX_ABS_VALUE) {
            throw new ExpressionError(label + ' : nombre invalide ou hors limites');
        }
        return number;
    }

    function parseNumber(text, name) {
        const label = name || 'Nombre';
        if (text.length > 64) {
            throw new ExpressionError(label + ' : saisie trop longue');
        }
        return checkedNumber(text.trim().replace(',', '.'), label);
    }

    function normalize(expression) {
        return expression.trim()
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/,/g, '.')
            .replace(/π/g, 'pi')
            .replace(/√/g, 'sqrt');
    }

    const CONSTANTS = { pi: Math.PI, e: Math.E };

    function applyFunction(name, x, degreeMode) {
        let result;
        switch (name) {
            case 'sin': result = Math.sin(degreeMode ? x * Math.PI / 180 : x); break;
            case 'cos': result = Math.cos(degreeMode ? x * Math.PI / 180 : x); break;
            case 'tan': result = Math.tan(degreeMode ? x * Math.PI / 180 : x); break;
            case 'asin': result = Math.asin(x); if (degreeMode) result = result * 180 / Math.PI; break;
            case 'acos': result = Math.acos(x); if (degreeMode) result = result * 180 / Math.PI; break;
            case 'atan': result = Math.atan(x); if (degreeMode) result = result * 180 / Math.PI; break;
            case 'sqrt': result = Math.sqrt(x); break;
            case 'ln': result = Math.log(x); break;
            case 'log': result = Math.log10(x); break;
            case 'exp': result = Math.exp(x); break;
            case 'abs': result = Math.abs(x); break;
            default: throw new ExpressionError('Fonction non autorisée');
        }
        return checkedNumber(result, 'Résultat');
    }

    const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'ln', 'log', 'exp', 'abs']);

    function tokenize(input) {
        const tokens = [];
        let i = 0;
        while (i < input.length) {
            const char = input[i];
            if (char === ' ') {
                i += 1;
                continue;
            }
            if (/[0-9.]/.test(char)) {
                let j = i;
                let dots = 0;
                while (j < input.length && /[0-9.]/.test(input[j])) {
                    if (input[j] === '.') dots += 1;
                    j += 1;
                }
                if (dots > 1) {
                    throw new ExpressionError('Syntaxe invalide');
                }
                tokens.push({ type: 'number', value: input.slice(i, j) });
                i = j;
                continue;
            }
            if (/[a-z]/.test(char)) {
                let j = i;
                while (j < input.length && /[a-z]/.test(input[j])) j += 1;
                tokens.push({ type: 'name', value: input.slice(i, j) });
                i = j;
                continue;
            }
            if (char === '/' && input[i + 1] === '/') {
                tokens.push({ type: 'op', value: '//' });
                i += 2;
                continue;
            }
            if ('+-*/^%()'.includes(char)) {
                tokens.push({ type: char === '(' || char === ')' ? 'paren' : 'op', value: char });
                i += 1;
                continue;
            }
            throw new ExpressionError('Caractère non autorisé : ' + char);
        }
        return tokens;
    }

    function parse(tokens, degreeMode) {
        let position = 0;

        function peek() {
            return tokens[position];
        }

        function parseExpression() {
            let value = parseTerm();
            while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
                const op = tokens[position].value;
                position += 1;
                const right = parseTerm();
                value = checkedNumber(op === '+' ? value + right : value - right, 'Résultat');
            }
            return value;
        }

        function parseTerm() {
            let value = parseUnary();
            while (peek() && peek().type === 'op' && ['*', '/', '//', '%'].includes(peek().value)) {
                const op = tokens[position].value;
                position += 1;
                const right = parseUnary();
                if (op === '*') value = value * right;
                else if (op === '/') {
                    if (right === 0) throw new ExpressionError('Division par zéro');
                    value = value / right;
                } else if (op === '//') {
                    if (right === 0) throw new ExpressionError('Division par zéro');
                    value = Math.floor(value / right);
                } else {
                    if (right === 0) throw new ExpressionError('Division par zéro');
                    value = value % right;
                }
                value = checkedNumber(value, 'Résultat');
            }
            return value;
        }

        function parseUnary() {
            if (peek() && peek().type === 'op' && (peek().value === '-' || peek().value === '+')) {
                const op = tokens[position].value;
                position += 1;
                const value = parseUnary();
                return checkedNumber(op === '-' ? -value : value, 'Résultat');
            }
            return parsePower();
        }

        function parsePower() {
            const base = parseAtom();
            if (peek() && peek().type === 'op' && peek().value === '^') {
                position += 1;
                const exponent = parseUnary();
                if (Math.abs(exponent) > MAX_EXPONENT) {
                    throw new ExpressionError('Exposant trop grand (limite : 100)');
                }
                return checkedNumber(Math.pow(base, exponent), 'Résultat');
            }
            return base;
        }

        function parseAtom() {
            const token = peek();
            if (!token) throw new ExpressionError('Expression incomplète');
            if (token.type === 'number') {
                position += 1;
                return checkedNumber(token.value, 'Nombre');
            }
            if (token.type === 'name') {
                position += 1;
                if (Object.prototype.hasOwnProperty.call(CONSTANTS, token.value)) {
                    return CONSTANTS[token.value];
                }
                if (FUNCTIONS.has(token.value)) {
                    const open = peek();
                    if (!open || open.value !== '(') {
                        throw new ExpressionError('La fonction ' + token.value + ' attend des parenthèses');
                    }
                    position += 1;
                    const argument = parseExpression();
                    const close = peek();
                    if (!close || close.value !== ')') {
                        throw new ExpressionError('Parenthèse fermante manquante');
                    }
                    position += 1;
                    return applyFunction(token.value, argument, degreeMode);
                }
                throw new ExpressionError('Variable inconnue : ' + token.value);
            }
            if (token.type === 'paren' && token.value === '(') {
                position += 1;
                const value = parseExpression();
                const close = peek();
                if (!close || close.value !== ')') {
                    throw new ExpressionError('Parenthèse fermante manquante');
                }
                position += 1;
                return value;
            }
            throw new ExpressionError('Syntaxe invalide');
        }

        const result = parseExpression();
        if (position < tokens.length) {
            throw new ExpressionError('Syntaxe invalide');
        }
        return result;
    }

    function evaluate(expression, options) {
        const opts = options || {};
        if (typeof expression !== 'string') {
            throw new ExpressionError('Expression invalide');
        }
        if (expression.length > MAX_EXPRESSION_LENGTH) {
            throw new ExpressionError('Expression trop longue (256 caractères maximum)');
        }
        const normalized = normalize(expression);
        if (!normalized) {
            throw new ExpressionError('Expression vide');
        }
        try {
            return parse(tokenize(normalized), Boolean(opts.degreeMode));
        } catch (error) {
            if (error instanceof ExpressionError) throw error;
            throw new ExpressionError('Valeur hors domaine mathématique');
        }
    }

    function formatResult(value) {
        const number = checkedNumber(value, 'Résultat');
        if (Math.abs(number) < 1e12 && Number.isInteger(number)) {
            return String(number);
        }
        return String(parseFloat(number.toPrecision(12)));
    }

    function solveLinear(a, b) {
        const aa = checkedNumber(a, 'a');
        const bb = checkedNumber(b, 'b');
        if (aa === 0) {
            return { status: bb === 0 ? 'all' : 'none', roots: [], discriminant: null };
        }
        return { status: 'one', roots: [checkedNumber(-bb / aa, 'Racine')], discriminant: null };
    }

    function solveQuadratic(a, b, c) {
        const aa = checkedNumber(a, 'a');
        const bb = checkedNumber(b, 'b');
        const cc = checkedNumber(c, 'c');
        if (aa === 0) {
            throw new ExpressionError('a doit être différent de zéro (degré 2)');
        }
        const scale = Math.max(Math.abs(aa), Math.abs(bb), Math.abs(cc));
        const na = aa / scale;
        const nb = bb / scale;
        const nc = cc / scale;
        if (na === 0) {
            throw new ExpressionError('Coefficients trop déséquilibrés');
        }
        const delta = nb * nb - 4 * na * nc;
        const actualDelta = bb * bb - 4 * aa * cc;
        if (delta > 0) {
            const sqrtDelta = Math.sqrt(delta);
            const q = -0.5 * (nb + (nb >= 0 ? sqrtDelta : -sqrtDelta));
            let roots;
            if (q !== 0) {
                roots = [checkedNumber(q / na, 'Racine'), checkedNumber(nc / q, 'Racine')];
            } else {
                roots = [
                    checkedNumber((-nb - sqrtDelta) / (2 * na), 'Racine'),
                    checkedNumber((-nb + sqrtDelta) / (2 * na), 'Racine')
                ];
            }
            roots.sort((x, y) => x - y);
            return { status: 'two', roots, discriminant: actualDelta };
        }
        if (delta === 0) {
            return { status: 'double', roots: [checkedNumber(-nb / (2 * na), 'Racine')], discriminant: actualDelta };
        }
        const real = checkedNumber(-nb / (2 * na), 'Racine');
        const imaginary = checkedNumber(Math.sqrt(-delta) / Math.abs(2 * na), 'Racine');
        return {
            status: 'complex',
            roots: [{ re: real, im: -imaginary }, { re: real, im: imaginary }],
            discriminant: actualDelta
        };
    }

    function solutionText(solution) {
        switch (solution.status) {
            case 'all': return 'Tout réel est solution.';
            case 'none': return 'Aucune solution.';
            case 'one': return 'x = ' + formatResult(solution.roots[0]);
            default: break;
        }
        const delta = 'Δ = ' + formatResult(solution.discriminant) + '\n';
        if (solution.status === 'double') {
            return delta + 'Racine double : x = ' + formatResult(solution.roots[0]);
        }
        if (solution.status === 'two') {
            return delta + 'x₁ = ' + formatResult(solution.roots[0]) + '\nx₂ = ' + formatResult(solution.roots[1]);
        }
        const real = solution.roots[1].re;
        const imaginary = Math.abs(solution.roots[1].im);
        return delta + 'x₁ = ' + formatResult(real) + ' − ' + formatResult(imaginary) + 'i\n'
            + 'x₂ = ' + formatResult(real) + ' + ' + formatResult(imaginary) + 'i';
    }

    return {
        ExpressionError,
        evaluate,
        formatResult,
        parseNumber,
        solveLinear,
        solveQuadratic,
        solutionText
    };
}));
