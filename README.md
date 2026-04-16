# أحرار الوطن — Les Libres de la Nation 🇹🇳

> Stack : **React 18 + Vite + Tailwind CSS + Firebase Auth**

---

## 🚀 Déploiement en 3 étapes

### 1. Installer
```bash
npm install
```

### 2. Configurer les variables d'environnement
```bash
cp .env.example .env
# Remplissez vos clés Firebase dans .env
```

> **⚠️ Sans Firebase** : le site fonctionne **entièrement** sans Firebase configuré. L'authentification sera simplement désactivée.

### 3. Déployer sur Vercel via GitHub

```bash
# Pousser sur GitHub
git init && git add . && git commit -m "init"
git remote add origin https://github.com/USER/ahrar-web.git
git push -u origin main

# Sur vercel.com → New Project → Import repo
# Ajouter les variables VITE_* dans Environment Variables
# Cliquer Deploy ✅
```

---

## 💻 Dev local
```bash
npm run dev      # → http://localhost:5173
npm run build    # Build production
npm run preview  # Tester le build
```

---

## 📁 Structure (simplifiée)
```
src/
  App.jsx      # Application complète (tout-en-un)
  main.jsx     # Point d'entrée
  index.css    # Tailwind
public/
  IMG_2993.png # Logo du parti
  IMG_2726.png # Image hero (ajoutez la vôtre)
.env.example   # Template variables
vercel.json    # Routing SPA
```

---

## 🌐 Fonctionnalités
- 🌍 **Bilingue FR/AR** avec RTL automatique
- 🔐 **Firebase Auth** (Email + Google) — optionnel
- 📋 **Formulaire adhésion** → webhook Make.com
- 📦 **Commander des flyers** → webhook
- 📅 **Proposer un événement** → webhook
- 📖 **Guide militant** — 12 catégories, 60+ fiches, recherche
- 📱 **Responsive** mobile/desktop

---

## ⚙️ Personnaliser
| Quoi | Où |
|---|---|
| Webhook URL | `VITE_WEBHOOK_URL` dans `.env` |
| Image hero | `public/IMG_2726.png` |
| Contenu FR/AR | Objet `T` dans `src/App.jsx` |
| Fiches guide | Objet `AX` dans `src/App.jsx` |
| Firebase | Variables `VITE_FIREBASE_*` dans `.env` |

---
*الالتزام الصادق — L'Engagement Sincère*
