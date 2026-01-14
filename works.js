// **********************        SÉLECTEURS & ÉLÉMENTS DU DOM              **********************

// Importer les fonctions d'authentification depuis le module centralisé
import { getToken, isUserLoggedIn, logoutUser } from './auth.js';

let works = [];
let boutonTous = document.querySelectorAll(".filtres button");
const loginLink = document.querySelector(".nav-login");
const sectionFiltres = document.querySelector(".filtres");
const sectionFiches = document.querySelector(".gallery");


// **********************        FONCTIONS DE RENDU (UI)                   **********************

export function createWorksInGallery(works) {
    for (let i = 0; i < works.length; i++) {
        const pieceElement = document.createElement("figure");
        const article = works[i];
        const imageElement = document.createElement("img");
        imageElement.src = article.imageUrl;
        const nomElement = document.createElement("figcaption");
        nomElement.innerText = article.title;
        
        sectionFiches.appendChild(pieceElement);
        pieceElement.appendChild(imageElement);
        pieceElement.appendChild(nomElement);
    }
}

function showAdminMode() {
    const elementsEdition = document.querySelectorAll(".hidden");
    elementsEdition.forEach(el => el.style.display = "flex");
    
    if (sectionFiltres) sectionFiltres.style.display = "none";

    loginLink.textContent = "logout";
    loginLink.href = "#"; // On reste sur la page actuelle
}

function hideAdminMode() {
    const elementsEdition = document.querySelectorAll(".hidden");
    elementsEdition.forEach(el => el.style.display = "none");
    
    const sectionFiltres = document.querySelector(".filtres");
    if (sectionFiltres) sectionFiltres.style.display = "flex";

    loginLink.textContent = "login";
    loginLink.href = "login.html";
}

function createFiltersButtons(categories) {
    const btnTous = document.createElement("button");
    btnTous.innerText = "Tous"
    btnTous.classList.add("btn-tous")
    sectionFiltres.appendChild(btnTous);
    for (let i = 0; i < categories.length; i++) {
        const btn = document.createElement("button");
        btn.innerText = `${categories[i].name}`;

    const className = categories[i].name
            .toLowerCase()
            .replace(/\s+/g, '-')     // Remplace les espaces par des tirets
            .replace(/[^a-z0-9-]/g, ''); // Supprime ce qui n'est pas lettre/chiffre/tiret

        btn.classList.add(`btn-${className}`);
        sectionFiltres.appendChild(btn);
    }
}


// **********************        ACTIONS API (DELETE & POST)               **********************

export async function getWorks(forceRefresh = false) {
    // Récupération des works éventuellement stockées dans le localStorage
    works = window.localStorage.getItem("works");
    
    if (forceRefresh) {
        window.localStorage.removeItem("works");
        works = null;
    }

    if (works === null) {
        // Récupération des works depuis l'API HTTP
        works = await fetch('http://localhost:5678/api/works').then(response => response.json());
        // Transformation des works en JSON
        const valeurWorks = JSON.stringify(works);
        // Stockage des informations dans le localStorage
        window.localStorage.setItem("works", valeurWorks);
    } else {
        works = JSON.parse(works);
    }
    return works;
}

export async function loadCategories() {
    const response = await fetch('http://localhost:5678/api/categories');
    const categories = await response.json();
    return categories
}

// **********************        GESTIONNAIRES D'ÉVÉNEMENTS (LISTENERS)    **********************

works = await getWorks();
createWorksInGallery(works);
const categories = await loadCategories()
createFiltersButtons(categories)
boutonTous = document.querySelectorAll(".filtres button");

boutonTous.forEach((btn, index) => {
    btn.addEventListener("click", function () {
        // On enlève la classe active de tous les boutons
        boutonTous.forEach(btn => btn.classList.remove("active"));
        // On ajoute la classe active au bouton cliqué
        this.classList.add("active");
        let workscategory = works;
        for (let i = 0; i < categories.length; i++) {
            const className = categories[i].name
                .toLowerCase()
                .replace(/\s+/g, '-')     // Remplace les espaces par des tirets
                .replace(/[^a-z0-9-]/g, ''); // Supprime ce qui n'est pas lettre/chiffre/tiret

            if (btn.classList.contains(`btn-${className}`)) {
                workscategory = works.filter(function (work) {
                    return work.categoryId === categories[i].id;
                })
            }
        }
        // Effacement de l'écran et régénération de la page
        document.querySelector(".gallery").innerHTML = "";
        createWorksInGallery(workscategory)
    });
});


const token = getToken();
// Si le token est présent dans localStorage, on est connecté
// localStorage persiste même après fermeture du navigateur
if (token) {
    showAdminMode();
}

loginLink.addEventListener("click", function (event) {
    // Si on est en mode "logout" (présence du token)
    if (isUserLoggedIn()) {
        event.preventDefault();
        // Utiliser la fonction centralisée pour déconnecter l'utilisateur
        logoutUser();
        hideAdminMode();
    }
    // Si pas de token, le lien se comporte normalement (va vers login.html)
});

console.log(works)