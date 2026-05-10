# Documentation Détaillée du Projet : AI Knowledge Management Platform

Ce document fournit une explication complète de l'architecture, du fonctionnement et des composants techniques du projet. Il s'adresse aux développeurs, aux chefs de projet ou à toute personne souhaitant comprendre l'organisation globale de l'application.

---

## 1. Présentation Générale
L'**AI Knowledge Management Platform** est une application web intelligente qui permet aux utilisateurs de télécharger des documents (PDF) et d'interagir avec une Intelligence Artificielle pour extraire des informations, générer des résumés ou poser des questions sur le contenu de ces documents.

Le projet repose sur la technologie de **RAG (Retrieval-Augmented Generation)**. Lorsqu'un utilisateur pose une question, le système ne se contente pas d'utiliser les connaissances générales de l'IA, mais va chercher le contexte pertinent directement dans les documents précédemment téléchargés.

---

## 2. Architecture Globale

Le projet est divisé en deux parties distinctes communiquant via une API REST :

*   **Backend (`/app`)** : Construit avec **Python** et le framework **FastAPI**. Il gère la logique métier, la base de données relationnelle, le stockage vectoriel et l'intégration des modèles d'intelligence artificielle (LLMs).
*   **Frontend (`/frontend`)** : Construit avec **React** et **Vite**. Il offre une interface utilisateur moderne, réactive et dynamique pour télécharger des fichiers et discuter avec l'assistant.

---

## 3. Détail du Backend (API & Intelligence Artificielle)

Le backend est structuré de manière modulaire, respectant les principes de séparation des préoccupations :

### 3.1. Structure des Répertoires
*   **`app/api/`** : Contient les contrôleurs et les routes RESTful (Authentification, Upload de documents, Chat, Génération).
*   **`app/core/`** : Gère la configuration de l'application (Variables d'environnement via `config.py`) et la sécurité (Authentification, JWT, hachage de mot de passe).
*   **`app/db/`** : Contient la définition de la base de données SQLite (SQLAlchemy) et la connexion à la base de données vectorielle (Qdrant).
*   **`app/services/`** : Le cœur de l'application. Contient la logique métier (RAG, traitement des PDF, génération de réponses).

### 3.2. Base de Données Relationnelle (SQLAlchemy & SQLite)
Le système utilise SQLite pour stocker les informations persistantes avec trois tables principales (`models.py`) :
1.  **`User`** : Stocke les informations des utilisateurs (Identifiant, Nom d'utilisateur, Mot de passe crypté).
2.  **`Document`** : Garde une trace des fichiers PDF uploadés (Nom du fichier, Date, Statut de traitement).
3.  **`ChatMessage`** : Stocke l'historique des conversations pour chaque utilisateur (Question, Réponse, Horodatage).

### 3.3. Moteur d'IA : RAG (Retrieval-Augmented Generation)
C'est le composant le plus avancé du système. Voici comment il fonctionne :

1.  **Ingestion des documents (`services/ingestion_service.py`)** :
    *   Lorsqu'un PDF est téléchargé, il est lu et découpé en petits morceaux de texte (chunks).
    *   Ces morceaux sont transformés en **Vecteurs** mathématiques à l'aide de modèles d'embeddings open-source (**HuggingFace / Sentence-Transformers**).
    *   Ces vecteurs sont sauvegardés dans une base de données spécialisée appelée **Qdrant** (stockage vectoriel).
2.  **Recherche et Réponse (`services/rag_service.py`)** :
    *   Quand un utilisateur pose une question via le chat, la question est elle aussi transformée en vecteur.
    *   Le système interroge **Qdrant** pour trouver les paragraphes les plus similaires sémantiquement dans les documents uploadés.
    *   Ces paragraphes (le contexte) et la question de l'utilisateur sont envoyés au LLM via l'API **Groq** (utilisant **LangChain** pour l'orchestration).
    *   Le LLM génère une réponse précise basée uniquement sur les documents fournis.

---

## 4. Détail du Frontend (Interface Utilisateur)

Le frontend est une Single Page Application (SPA) construite avec React.

### Technologies Clés
*   **React 19 & Vite** : Pour un développement ultra-rapide et un rendu fluide.
*   **React Router** : Pour la navigation entre la page de connexion, le tableau de bord et l'interface de chat.
*   **Axios** : Pour effectuer des requêtes HTTP vers le backend FastAPI de manière asynchrone (en incluant le token JWT de sécurité).

### Flux Utilisateur
1.  **Authentification** : L'utilisateur se connecte, le backend retourne un token JWT stocké localement.
2.  **Tableau de bord (Dashboard)** : L'utilisateur peut voir ses anciens chats et télécharger de nouveaux documents PDF.
3.  **Interface de Chat** : Une interface de type messagerie où l'utilisateur dialogue avec l'assistant IA.

---

## 5. Sécurité et Performances

*   **Sécurité** : 
    *   Les mots de passe ne sont jamais stockés en clair (hachage bcrypt via `passlib`).
    *   Toutes les routes API critiques sont protégées par des jetons **JWT (JSON Web Tokens)**.
    *   CORS est configuré pour accepter les requêtes du frontend.
*   **Performances** :
    *   L'utilisation de **FastAPI** permet un traitement asynchrone ultra-rapide.
    *   L'intégration de l'API **Groq** offre des temps d'inférence LLM parmi les plus rapides du marché, garantissant une expérience de chat en temps réel, sans latence.
    *   La base vectorielle **Qdrant** permet de rechercher dans des milliers de pages de PDF en quelques millisecondes.
