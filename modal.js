import {createWorksInGallery, getWorks, loadCategories} from "./works.js";
import {afficherMessageErreur} from "./login.js"

// **********************        SÉLECTEURS & ÉLÉMENTS DU DOM              **********************
let works = [];
const modal = document.getElementById("modal");
const modalGallery = document.querySelector(".modal-gallery");
const openModalButtons = document.querySelectorAll(".js-open-modal");
const closeModalButton = document.querySelector(".js-close-modal");

const form = document.querySelector(".js-form-ajout-work");
const formContainer = document.querySelector(".js-form-ajout-work-container");
const modalContent = document.querySelector(".modal-content");
const btnAjoutPhoto = document.getElementById("js-ajout-image");
const inputFile = document.getElementById("image");
const imagePreview = document.getElementById("img-preview");
const categorySelect = document.getElementById("category");

const ajouterWorkButton = document.querySelector(".js-ajouter-work-button");
const backToGalleryButton = document.querySelector(".js-back-to-gallery");
const btnSubmit = document.querySelector(".js-submit-work");


// **********************        FONCTIONS DE RENDU (UI)                   **********************

function createWorksInGalleryModal(worksList) {
    modalGallery.innerHTML = "";
    worksList.forEach(work => {
        const figureModal = document.createElement("figure");
        figureModal.classList.add("figure-modal");
        figureModal.setAttribute("data-id", work.id);

        figureModal.innerHTML = `
            <img src="${work.imageUrl}" alt="${work.title}">
            <button class="supprimer-work-btn">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        modalGallery.appendChild(figureModal);
    });
}

function refreshAllGalleries() {
    document.querySelector(".gallery").innerHTML = "";
    modalGallery.innerHTML = "";
    createWorksInGallery(works);
    createWorksInGalleryModal(works);
}

// **********************        ACTIONS API (DELETE & POST)               **********************

async function supprimerWork(id) {
    const token = window.localStorage.getItem("token");
    try {
        const response = await fetch(`http://localhost:5678/api/works/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.ok) {
            window.localStorage.removeItem("works");
            works = works.filter(w => w.id !== parseInt(id));
            refreshAllGalleries();
        }
    } catch (error) { console.error("Erreur suppression:", error); }
}

async function ajouterWork(NewWork) {
    const token = window.localStorage.getItem("token");
    try {
        const response = await fetch(`http://localhost:5678/api/works`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: NewWork
        });

        if (response.ok) {
            console.log("Envoi réussi à l'API")
            works = await getWorks(true);
            refreshAllGalleries()
            imagePreview.src = "#";
        } else {
            // Si l'API répond mais avec une erreur (ex: 400 ou 401)
            const errorDetail = await response.text();
            console.error("Erreur API :", response.status, errorDetail);
            alert("Erreur lors de l'ajout : " + response.status);refreshAllGalleries();
        }
    } catch (error) { console.error("Erreur ajout:", error); }
}

// **********************        GESTIONNAIRES D'ÉVÉNEMENTS (LISTENERS)    **********************

async function init() {
    works = await getWorks();
    createWorksInGalleryModal(works);
}
init();

// Ouverture/Fermeture Modale
openModalButtons.forEach(btn => btn.addEventListener("click", () => modal.style.display = "flex"));
closeModalButton.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

// Création du select du form avec les catégories dynamiques
const categories = await loadCategories()
categorySelect.innerHTML = '<option value=""></option>';
categories.forEach(cat => {
    const option = new Option(cat.name, cat.id);
    categorySelect.appendChild(option);
});


// Navigation interne Modale (Vue Ajout / Vue Galerie)
ajouterWorkButton.addEventListener("click", async () => {
    modalContent.style.display = "none";
    ajouterWorkButton.style.display = "none";
    backToGalleryButton.style.display = "block";
    formContainer.style.display = "block";
    form.style.display = "flex";
});

backToGalleryButton.addEventListener("click", () => {
    modalContent.style.display = "block";
    ajouterWorkButton.style.display = "block";
    formContainer.style.display = "none";
    form.style.display = "none";
    backToGalleryButton.style.display = "none";
});

// Délégation d'événement pour la suppression
modalGallery.addEventListener("click", (e) => {
    const btn = e.target.closest(".supprimer-work-btn");
    if (btn) {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.parentElement.dataset.id;
        supprimerWork(id);
    }
});

// Gestion Aperçu Image
btnAjoutPhoto.addEventListener("click", (e) => {
    inputFile.click();
});
inputFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    const maxSize = 4 * 1024 * 1024; // 4 Mo en octets

    if (file) {
        if (file.size > maxSize) {
            afficherMessageErreur("errorNewWork", "Le fichier est trop volumineux (max 4 Mo)");
            inputFile.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            imagePreview.src = e.target.result;
            imagePreview.style.display = "block";
            document.getElementById("js-icon-ajout-work").style.display = "none";
            document.getElementById("js-ajout-image").style.display = "none";
            document.querySelector(".image-upload-container p").style.display = "none";
        };
        reader.readAsDataURL(file);
    }
});

// Soumission Formulaire

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData();
    const file = inputFile.files[0]; 
    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;

    if (!file || !title || !category) {
        afficherMessageErreur("errorNewWork", "Veuillez remplir tous les champs");
        return;
    }

    formData.append("image", file);
    formData.append("title", title);
    formData.append("category", parseInt(category));
    
    await ajouterWork(formData);

    form.reset();
    imagePreview.style.display = "none";
    document.getElementById("js-icon-ajout-work").style.display = "block";
    document.getElementById("js-ajout-image").style.display = "block";
    document.querySelector(".image-upload-container p").style.display = "block";
});