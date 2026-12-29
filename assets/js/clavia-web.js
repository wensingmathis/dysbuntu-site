/* Clavia — version web de démonstration.
 * Portage JavaScript des règles de src/engine.py et d'une sélection de leçons
 * de src/content.py de Clavia (licence MIT). */
(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        root.ClaviaWeb = api;
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const LESSONS = [
        { id: 1, kind: 'Mots', title: 'Les premiers mots', description: 'Des mots courts et fréquents.',
            prompts: ['ami', 'vie', 'lune', 'salut', 'merci', 'bonjour'], targetCpm: 55 },
        { id: 3, kind: 'Mots', title: 'Les voyelles et les accents', description: 'Travaille é, è, à, ù et ç.',
            prompts: ['école', 'élève', 'père', 'français', 'où', 'déjà'], targetCpm: 70 },
        { id: 5, kind: 'Mots', title: 'La ponctuation', description: 'Apprends à écrire les signes courants.',
            prompts: ['bonjour !', 'd’accord', 'merci.', 'ça va ?', 'à bientôt !'], targetCpm: 85 },
        { id: 7, kind: 'Phrases', title: 'Mes premières phrases', description: 'Découvre les espaces et les majuscules.',
            prompts: ['Je suis ici.', 'Il fait beau.', 'Tu as un livre.'], targetCpm: 75 },
        { id: 9, kind: 'Phrases', title: 'Les accents', description: 'Quelques phrases avec les accents français.',
            prompts: ['L’été est agréable.', 'Mon frère va à l’école.', 'Où est passée la clé ?'], targetCpm: 90 },
        { id: 13, kind: 'Textes', title: 'Mon premier texte', description: 'Un paragraphe simple à recopier.',
            prompts: ['Bonjour ! Je m’appelle Alex. J’aime apprendre de nouvelles choses. Aujourd’hui, je découvre le clavier et je prends mon temps.'], targetCpm: 105 }
    ];

    function isApostrophe(char) {
        return char === '\'' || char === '’';
    }

    function sameCharacter(typed, expected) {
        return typed === expected || (isApostrophe(typed) && isApostrophe(expected));
    }

    function matchesTarget(target, entered) {
        if (target.length !== entered.length) return false;
        for (let i = 0; i < target.length; i += 1) {
            if (!sameCharacter(entered[i], target[i])) return false;
        }
        return true;
    }

    function nextExpected(target, entered) {
        return entered.length < target.length ? target[entered.length] : '';
    }

    function errorPositions(target, entered) {
        const positions = new Set();
        for (let i = 0; i < entered.length; i += 1) {
            if (i >= target.length || !sameCharacter(entered[i], target[i])) {
                positions.add(i);
            }
        }
        return positions;
    }

    function computeMetrics(correctChars, attempts, errors, elapsed, goalCpm) {
        const ints = [correctChars, attempts, errors, goalCpm];
        if (ints.some(v => !Number.isInteger(v))
            || correctChars < 0 || attempts < 0 || errors < 0 || errors > attempts
            || correctChars > attempts || goalCpm <= 0) {
            throw new Error('Compteurs ou objectif incohérents.');
        }
        if (typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < 0) {
            throw new Error('Durée invalide.');
        }
        const safeElapsed = Math.max(1.0, elapsed);
        const accuracy = attempts ? 100 * (attempts - errors) / attempts : 100.0;
        const cpm = Math.round(correctChars * 60 / safeElapsed);
        const multiplier = Math.max(0.15, accuracy / 100);
        const base = correctChars * 5;
        const speedBonus = Math.min(300, Math.round(cpm / goalCpm * 100));
        const score = correctChars ? Math.round((base + speedBonus) * multiplier) : 0;
        const xp = correctChars ? Math.max(5, Math.round(score / 5)) : 0;
        const stars = correctChars
            ? (accuracy >= 95 && cpm >= goalCpm ? 3 : accuracy >= 85 ? 2 : 1)
            : 0;
        return { accuracy: Math.round(accuracy * 10) / 10, cpm, score, xp, stars };
    }

    function levelFromXp(xp) {
        if (!Number.isInteger(xp) || xp < 0) {
            throw new Error('XP invalide.');
        }
        return 1 + Math.floor(xp / 500);
    }

    return {
        LESSONS,
        sameCharacter,
        matchesTarget,
        nextExpected,
        errorPositions,
        computeMetrics,
        levelFromXp
    };
}));
