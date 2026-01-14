// **********************        GESTION DE L'AUTHENTIFICATION            **********************

/**
 * Récupère le token stocké dans localStorage
 * @returns {string|null} Le token s'il existe, null sinon
 */
export function getToken() {
    return window.localStorage.getItem("token");
}

/**
 * Vérifie si l'utilisateur est connecté
 * @returns {boolean} true si un token existe dans localStorage, false sinon
 */
export function isUserLoggedIn() {
    return getToken() !== null;
}

/**
 * Stocke le token dans localStorage pour persister la connexion
 * localStorage conserve les données même après fermeture du navigateur
 * @param {string} token - Le token JWT reçu de l'API
 */
export function setToken(token) {
    window.localStorage.setItem("token", token);
}

/**
 * Supprime le token du localStorage et déconnecte l'utilisateur
 */
export function clearToken() {
    window.localStorage.removeItem("token");
}

/**
 * Réinitialise la session de l'utilisateur
 * Supprime le token et les champs du formulaire
 */
export function logoutUser() {
    clearToken();
    // Vider les champs du formulaire s'ils existent
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');
    if (emailField) emailField.value = "";
    if (passwordField) passwordField.value = "";
}
