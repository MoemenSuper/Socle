# Socle

Application de gestion de parc informatique et de support : équipements, employés, affectations, tickets, interventions et maintenance.

[![Un ordinateur en stock est glissé vers le département Marketing, puis affecté à un employé](socle-apercu.webp)](socle-demo.mp4)

**[Voir la démonstration complète (1 min 28)](socle-demo.mp4)**

## Fonctionnalités

- **Vue d'ensemble** : le parc en 3D, un socle par département. On glisse un appareil d'un socle à l'autre pour l'affecter ou le rendre.
- **Équipements** : liste avec recherche et filtres, fiche avec garantie et historique.
- **Employés** : classés par département, avec leur matériel.
- **Affectations** : remise et restitution du matériel.
- **Tickets** : tableau par statut (ouvert, assigné, en cours, résolu) et interventions.
- **Techniciens** : tickets en charge et durée moyenne d'intervention.
- **Maintenance** : calendrier des visites et retards.

Quelques règles appliquées par le serveur :

- un équipement en panne ou réformé ne peut pas être affecté ;
- un équipement n'a qu'une affectation en cours à la fois ;
- un ticket ne peut être résolu qu'après au moins une intervention.

## Technologies

Java 17, Spring Boot 4.2 (Web MVC, Data JPA, Validation), MySQL, Lombok, Maven. Interface en HTML, CSS et JavaScript, scène 3D en WebGL 2.

## Lancer le projet

Il faut un JDK 17 ou plus récent et un serveur MySQL sur le port 3306.

1. Créer la base :

   ```sql
   CREATE DATABASE socle_db;
   ```

2. Donner le mot de passe de l'utilisateur `root` de MySQL, puis démarrer.

   Windows (PowerShell) :

   ```powershell
   $env:DB_PASSWORD = "votre_mot_de_passe"
   .\mvnw.cmd spring-boot:run
   ```

   Linux ou macOS :

   ```bash
   export DB_PASSWORD="votre_mot_de_passe"
   sh mvnw spring-boot:run
   ```

3. Ouvrir <http://localhost:8081>.

Les tables sont créées au premier démarrage. Si la base est vide, des données de démonstration sont ajoutées ; pour s'en passer, mettre `socle.demo=false` dans `src/main/resources/application.properties`.

## API

| Ressource | Chemin |
| --- | --- |
| Équipements | `/api/equipements` |
| Types d'équipement | `/api/types-equipement` |
| Départements | `/api/departements` |
| Employés | `/api/employes` |
| Affectations | `/api/affectations` |
| Techniciens | `/api/techniciens` |
| Tickets et interventions | `/api/tickets` |
| Maintenances | `/api/maintenances` |

Le modèle de données et les règles de gestion sont détaillés dans le [cahier des charges](cahier-des-charges.pdf).

## Équipe

Moemen Ouerghui, Mohamed Adem Zouabi, Firas Chandoul, Yessmine Zenkri et Oussema Amer.

## Licence

[MIT](LICENSE)
