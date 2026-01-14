// **********************        SÉLECTEURS & ÉLÉMENTS DU DOM              **********************

// Importer les fonctions d'authentification depuis le module centralisé
import { setToken, logoutUser } from './auth.js';

const formulaire = document.querySelector('form');

// **********************        FONCTIONS DE RENDU (UI)                   **********************

/**
 * Cette fonction affiche le message d'erreur passé en paramètre. 
 * Si le span existe déjà, alors il est réutilisé pour ne pas multiplier
 * les messages d'erreurs. 
 * @param {string} message */
export function afficherMessageErreur(id, message) {
    let spanErreurMessage = document.getElementById(id)
    if (!spanErreurMessage) {
        let popup = document.querySelector("form")
        spanErreurMessage = document.createElement("span")
        spanErreurMessage.id = "erreurMessage"
        popup.append(spanErreurMessage)
    }
    spanErreurMessage.innerText = message
}

// **********************        ACTIONS API (DELETE & POST)               **********************

async function login(connection) {   
   // Création de la charge utile
    const chargeutile = JSON.stringify(connection);
    // Envoyer les infos à l'API pour vérification
    try {
        const response = await fetch('http://localhost:5678/api/users/login', {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: chargeutile,
        })
        console.log(response);

        // Traiter la réponse du serveur
        if (response.ok) {            
            const data = await response.json();
            // Stocker le token via la fonction centralisée
            setToken(data.token);
            // Rediriger vers la page d'accueil
            window.location.href = "index.html";
        } else {            
            // Afficher le message demandé dans la consigne
            afficherMessageErreur("errorLogin", "Erreur dans l’identifiant ou le mot de passe")
        }
    } catch (error) {
        console.error("Erreur technique :", error);
    }
};

// **********************        GESTIONNAIRES D'ÉVÉNEMENTS (LISTENERS)    **********************
if (formulaire) {
    formulaire.reset();
}

formulaire.addEventListener('submit', async function(event) {
    // Empêche le rechargement de la page
    event.preventDefault(); 
    // Récupérer les valeurs des champs
    const connection = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };
    login(connection)
})