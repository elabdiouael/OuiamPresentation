// src/data/content.ts

// On importe uniquement les modules du projet de l'étudiante
import { project_prepa } from './modules/project_prepa';
import { project_ds } from './modules/projet_ds'; // Assure-toi que le fichier s'appelle bien projet_ds.ts

// Fusion propre : Juste Prepa + DS
export const slides = [
  ...project_prepa,
  ...project_ds
];

// Configuration du Menu (Navigation)
export const chapters = {
  "Project Prepa": 0,
  "Project DS": project_prepa.length
};