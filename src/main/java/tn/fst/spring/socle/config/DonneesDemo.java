package tn.fst.spring.socle.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tn.fst.spring.socle.entity.*;
import tn.fst.spring.socle.repository.*;

import java.time.LocalDate;

import static tn.fst.spring.socle.entity.EtatEquipement.*;

/**
 * Données fictives pour la démonstration. Ne fait rien si la base contient déjà
 * des équipements, ou si socle.demo=false dans application.properties.
 */
@Configuration
@RequiredArgsConstructor
public class DonneesDemo {
    private final TypeEquipementRepository types;
    private final EquipementRepository equipements;
    private final DepartementRepository departements;
    private final EmployeRepository employes;
    private final TechnicienRepository techniciens;
    private final AffectationRepository affectations;
    private final TicketRepository tickets;
    private final MaintenanceRepository maintenances;

    private final LocalDate auj = LocalDate.now();

    @Bean
    CommandLineRunner chargerDonneesDemo(@Value("${socle.demo:false}") boolean actif) {
        return args -> {
            if (actif && equipements.count() == 0 && types.count() == 0 && employes.count() == 0) {
                charger();
            }
        };
    }

    private void charger() {
        TypeEquipement portable = type("PC portable");
        TypeEquipement fixe = type("PC fixe");
        TypeEquipement ecran = type("Écran");
        TypeEquipement imprimante = type("Imprimante");
        TypeEquipement telephone = type("Téléphone");
        TypeEquipement serveur = type("Serveur");

        Departement finance = departement("Finance", "Bâtiment A, 2e étage");
        Departement rh = departement("Ressources humaines", "Bâtiment A, 1er étage");
        Departement marketing = departement("Marketing", "Bâtiment B, 1er étage");
        Departement production = departement("Production", "Atelier");
        Departement informatique = departement("Informatique", "Bâtiment B, rez-de-chaussée");

        Employe sonia = employe("E-1042", "Trabelsi", "Sonia", "Comptable", finance);
        Employe karim = employe("E-1057", "Mejri", "Karim", "Contrôleur de gestion", finance);
        Employe ines = employe("E-1063", "Gharbi", "Inès", "Responsable paie", rh);
        Employe walid = employe("E-1071", "Jlassi", "Walid", "Chargé de recrutement", rh);
        Employe rania = employe("E-1088", "Khelifi", "Rania", "Cheffe de produit", marketing);
        Employe skander = employe("E-1090", "Bouzid", "Skander", "Graphiste", marketing);
        Employe hela = employe("E-1102", "Saidi", "Hela", "Chargée de communication", marketing);
        Employe nabil = employe("E-1115", "Hamdi", "Nabil", "Chef d'atelier", production);
        Employe amel = employe("E-1123", "Ferchichi", "Amel", "Responsable qualité", production);
        Employe tarek = employe("E-1131", "Ayari", "Tarek", "Administrateur système", informatique);
        Employe mouna = employe("E-1140", "Belhadj", "Mouna", "Développeuse", informatique);

        Technicien youssef = technicien("Mansouri", "Youssef", Specialite.MATERIEL, "20 114 508");
        Technicien leila = technicien("Chebbi", "Leïla", Specialite.RESEAU, "22 407 961");
        Technicien anis = technicien("Riahi", "Anis", Specialite.LOGICIEL, "24 835 270");

        // Finance
        Equipement p1 = materiel("5CD3120KTR", "HP", "EliteBook 840", portable, 26, 10, EN_SERVICE, sonia);
        materiel("CN0F4R6P11", "Dell", "P2422H", ecran, 26, 34, EN_SERVICE, sonia);
        Equipement p2 = materiel("PF3XK9L2", "Lenovo", "ThinkPad T14", portable, 14, 22, EN_SERVICE, karim);
        materiel("CN0F4R6P12", "Dell", "P2422H", ecran, 14, 22, EN_SERVICE, karim);
        Equipement i1 = materiel("VNC4K21907", "HP", "LaserJet Pro M404", imprimante, 31, 1, EN_PANNE, karim);
        // Ressources humaines
        Equipement p3 = materiel("5CD3120KTS", "HP", "EliteBook 840", portable, 26, 10, EN_SERVICE, ines);
        materiel("R58N90XWQA", "Samsung", "Galaxy A54", telephone, 9, 15, EN_SERVICE, ines);
        materiel("PF3XK9L7", "Lenovo", "ThinkPad T14", portable, 14, 22, EN_SERVICE, walid);
        // Marketing
        Equipement p4 = materiel("C02ZK1YHMD", "Apple", "MacBook Pro 14", portable, 11, 13, EN_SERVICE, rania);
        Equipement f1 = materiel("CZC0418QRD", "HP", "Z2 Tower G9", fixe, 20, 16, EN_SERVICE, skander);
        materiel("CN0H7W2K31", "Dell", "UltraSharp U2723QE", ecran, 20, 16, EN_SERVICE, skander);
        materiel("CN0H7W2K32", "Dell", "UltraSharp U2723QE", ecran, 20, 16, EN_SERVICE, skander);
        Equipement p5 = materiel("PF4A71QM", "Lenovo", "ThinkPad X1 Carbon", portable, 8, 28, EN_PANNE, hela);
        materiel("R58N90XWQB", "Samsung", "Galaxy A54", telephone, 9, 15, EN_SERVICE, rania);
        // Production
        Equipement f2 = materiel("4CE2070B9L", "HP", "ProDesk 400 G7", fixe, 34, 2, EN_SERVICE, nabil);
        materiel("CNK9280S4T", "HP", "E22 G4", ecran, 34, 2, EN_SERVICE, nabil);
        Equipement i2 = materiel("X4ZE118203", "Epson", "EcoTank L6270", imprimante, 17, 7, EN_SERVICE, nabil);
        materiel("5CD3120KTX", "HP", "EliteBook 840", portable, 26, 10, EN_SERVICE, amel);
        // Informatique
        Equipement s1 = materiel("SGH042WX8P", "HPE", "ProLiant DL380", serveur, 40, 20, EN_SERVICE, tarek);
        Equipement s2 = materiel("7X06CTO1WW", "Lenovo", "ThinkSystem SR650", serveur, 22, 38, EN_SERVICE, tarek);
        materiel("PF4A71QX", "Lenovo", "ThinkPad X1 Carbon", portable, 8, 28, EN_SERVICE, tarek);
        Equipement f3 = materiel("8CG1163ZN4", "Dell", "Precision 3660", fixe, 12, 24, EN_SERVICE, mouna);
        materiel("CN0H7W2K40", "Dell", "UltraSharp U2723QE", ecran, 12, 24, EN_SERVICE, mouna);
        // Réserve
        Equipement r1 = materiel("PF3XK9M4", "Lenovo", "ThinkPad T14", portable, 14, 22, EN_STOCK, null);
        materiel("PF3XK9M5", "Lenovo", "ThinkPad T14", portable, 14, 22, EN_STOCK, null);
        materiel("CN0F4R6P20", "Dell", "P2422H", ecran, 26, 34, EN_STOCK, null);
        materiel("R58N90XWQF", "Samsung", "Galaxy A54", telephone, 9, 15, EN_STOCK, null);
        materiel("4CE2070B2A", "HP", "ProDesk 400 G5", fixe, 62, -26, REFORME, null);
        Equipement r2 = materiel("CNU350C7QF", "HP", "ProBook 450 G5", portable, 58, -22, REFORME, null);

        // Affectations terminées, pour l'historique
        affecter(p5, skander, auj.minusDays(230), auj.minusDays(120));
        affecter(r1, walid, auj.minusDays(330), auj.minusDays(170));
        affecter(p1, amel, auj.minusDays(350), auj.minusDays(260));
        affecter(r2, ines, auj.minusDays(360), auj.minusDays(215));
        affecter(f3, tarek, auj.minusDays(300), auj.minusDays(190));

        ticket("L'imprimante bloque le papier", "Bourrage à chaque impression recto verso depuis lundi.",
                Priorite.HAUTE, StatutTicket.EN_COURS, i1, karim, youssef, 4, 45);
        ticket("Écran noir au démarrage", "Le voyant s'allume mais rien ne s'affiche.",
                Priorite.CRITIQUE, StatutTicket.ASSIGNE, p5, hela, youssef, 1);
        ticket("Wi-Fi qui coupe en réunion", "Déconnexions dans la salle du 2e étage.",
                Priorite.MOYENNE, StatutTicket.EN_COURS, p2, karim, leila, 6, 30, 50);
        ticket("Licence Adobe expirée", "Illustrator demande une nouvelle clé.",
                Priorite.HAUTE, StatutTicket.OUVERT, f1, skander, null, 0);
        ticket("Batterie qui ne tient plus", "Moins d'une heure d'autonomie.",
                Priorite.BASSE, StatutTicket.OUVERT, p3, ines, null, 3);
        ticket("Ventilateur bruyant", "Bruit continu même au repos.",
                Priorite.BASSE, StatutTicket.OUVERT, f2, nabil, null, 5);
        ticket("Sauvegarde nocturne en échec", "Erreur d'espace disque dans le journal.",
                Priorite.CRITIQUE, StatutTicket.RESOLU, s1, tarek, leila, 16, 90, 35);
        ticket("Mise à jour du logiciel de paie", "Passage à la nouvelle version avant la clôture.",
                Priorite.MOYENNE, StatutTicket.RESOLU, p3, ines, anis, 21, 60);
        ticket("Clavier à remplacer", "Trois touches ne répondent plus.",
                Priorite.BASSE, StatutTicket.RESOLU, p1, sonia, youssef, 27, 25);
        ticket("Accès au dossier partagé refusé", "Message de droits insuffisants.",
                Priorite.MOYENNE, StatutTicket.RESOLU, p4, rania, anis, 33, 20);

        maintenance(s1, leila, -6, 90, StatutMaintenance.PLANIFIEE);
        maintenance(i2, youssef, -2, 60, StatutMaintenance.PLANIFIEE);
        maintenance(s2, leila, 2, 90, StatutMaintenance.PLANIFIEE);
        maintenance(f1, anis, 5, 180, StatutMaintenance.PLANIFIEE);
        maintenance(f2, youssef, 9, 180, StatutMaintenance.PLANIFIEE);
        maintenance(f3, anis, 16, 180, StatutMaintenance.PLANIFIEE);
        maintenance(i1, youssef, 23, 60, StatutMaintenance.PLANIFIEE);
        maintenance(s2, leila, -14, 90, StatutMaintenance.REALISEE);
        maintenance(f3, anis, -10, 180, StatutMaintenance.ANNULEE);
    }

    private TypeEquipement type(String libelle) {
        TypeEquipement type = new TypeEquipement();
        type.setLibelle(libelle);
        return types.save(type);
    }

    private Departement departement(String nom, String localisation) {
        Departement departement = new Departement();
        departement.setNom(nom);
        departement.setLocalisation(localisation);
        return departements.save(departement);
    }

    private void remplir(Personne personne, String nom, String prenom, String email) {
        personne.setNom(nom);
        personne.setPrenom(prenom);
        personne.setEmail(email);
    }

    private Employe employe(String matricule, String nom, String prenom, String poste, Departement departement) {
        Employe employe = new Employe();
        remplir(employe, nom, prenom, matricule.toLowerCase() + "@example.com");
        employe.setMatricule(matricule);
        employe.setPoste(poste);
        employe.setDepartement(departement);
        return employes.save(employe);
    }

    private Technicien technicien(String nom, String prenom, Specialite specialite, String telephone) {
        Technicien technicien = new Technicien();
        remplir(technicien, nom, prenom, nom.toLowerCase() + "@example.com");
        technicien.setSpecialite(specialite);
        technicien.setTelephone(telephone);
        return techniciens.save(technicien);
    }

    private Equipement materiel(String serie, String marque, String modele, TypeEquipement type,
                                int achatIlYaMois, int garantieDansMois, EtatEquipement etat, Employe detenteur) {
        Equipement equipement = new Equipement();
        equipement.setNumeroSerie(serie);
        equipement.setMarque(marque);
        equipement.setModele(modele);
        equipement.setType(type);
        equipement.setDateAchat(auj.minusMonths(achatIlYaMois));
        equipement.setDateFinGarantie(auj.plusMonths(garantieDansMois).plusDays(serie.length()));
        equipement.setEtat(etat);
        equipements.save(equipement);
        if (detenteur != null) {
            int anciennete = 40 + (int) (equipement.getId() * 37 % 80);
            affecter(equipement, detenteur, auj.minusDays(anciennete), null);
        }
        return equipement;
    }

    private void affecter(Equipement equipement, Employe employe, LocalDate debut, LocalDate fin) {
        Affectation affectation = new Affectation();
        affectation.setEquipement(equipement);
        affectation.setEmploye(employe);
        affectation.setDateDebut(debut);
        affectation.setDateFin(fin);
        affectations.save(affectation);
    }

    private void ticket(String titre, String description, Priorite priorite, StatutTicket statut,
                        Equipement equipement, Employe declarant, Technicien technicien,
                        int creeIlYaJours, int... dureesInterventions) {
        Ticket ticket = new Ticket();
        ticket.setTitre(titre);
        ticket.setDescription(description);
        ticket.setPriorite(priorite);
        ticket.setStatut(statut);
        ticket.setEquipement(equipement);
        ticket.setDeclarant(declarant);
        ticket.setTechnicien(technicien);
        ticket.setDateCreation(auj.minusDays(creeIlYaJours));
        int jour = creeIlYaJours;
        for (int duree : dureesInterventions) {
            jour = Math.max(0, jour - 2);
            Intervention intervention = new Intervention();
            intervention.setDateIntervention(auj.minusDays(jour));
            intervention.setDureeMinutes(duree);
            intervention.setDescription(ticket.getInterventions().isEmpty() ? "Diagnostic sur place" : "Réparation et vérification");
            intervention.setTechnicien(technicien);
            intervention.setTicket(ticket);
            ticket.getInterventions().add(intervention);
        }
        if (statut == StatutTicket.RESOLU) {
            ticket.setDateCloture(auj.minusDays(jour));
        }
        tickets.save(ticket);
    }

    private void maintenance(Equipement equipement, Technicien technicien, int dansJours,
                             int periodicite, StatutMaintenance statut) {
        Maintenance maintenance = new Maintenance();
        maintenance.setEquipement(equipement);
        maintenance.setTechnicien(technicien);
        maintenance.setDatePrevue(auj.plusDays(dansJours));
        maintenance.setPeriodiciteJours(periodicite);
        maintenance.setStatut(statut);
        if (statut == StatutMaintenance.REALISEE) {
            maintenance.setDateRealisation(auj.plusDays(dansJours));
        }
        maintenances.save(maintenance);
    }
}
