package tn.fst.spring.socle.service.impl;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.fst.spring.socle.entity.Employe;
import tn.fst.spring.socle.entity.Equipement;
import tn.fst.spring.socle.entity.Intervention;
import tn.fst.spring.socle.entity.StatutTicket;
import tn.fst.spring.socle.entity.Technicien;
import tn.fst.spring.socle.entity.Ticket;
import tn.fst.spring.socle.repository.EmployeRepository;
import tn.fst.spring.socle.repository.EquipementRepository;
import tn.fst.spring.socle.repository.InterventionRepository;
import tn.fst.spring.socle.repository.TechnicienRepository;
import tn.fst.spring.socle.repository.TicketRepository;
import tn.fst.spring.socle.service.ITicketService;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TicketServiceImpl implements ITicketService {
    private final TicketRepository ticketRepository;
    private final InterventionRepository interventionRepository;
    private final EquipementRepository equipementRepository;
    private final EmployeRepository employeRepository;
    private final TechnicienRepository technicienRepository;

    // RG4 : un ticket est créé OUVERT, sans technicien
    @Override
    public Ticket ajouterTicket(Ticket ticket) {
        ticket.setEquipement(trouverEquipement(ticket.getEquipement().getId()));
        ticket.setDeclarant(trouverEmploye(ticket.getDeclarant().getId()));
        ticket.setStatut(StatutTicket.OUVERT);
        ticket.setTechnicien(null);
        ticket.setDateCreation(LocalDate.now());
        ticket.setDateCloture(null);
        ticket.setInterventions(new ArrayList<>());
        return ticketRepository.save(ticket);
    }

    @Override
    public List<Ticket> obtenirTousLesTickets() {
        return ticketRepository.findAll();
    }

    @Override
    public Optional<Ticket> obtenirTicketParId(Long id) {
        return ticketRepository.findById(id);
    }

    // Le statut et le technicien ont leurs propres méthodes, pour que RG4 et RG5 soient toujours vérifiées
    @Override
    @Transactional
    public Ticket modifierTicket(Long id, Ticket ticket) {
        Ticket existant = trouverTicket(id);
        existant.setTitre(ticket.getTitre());
        existant.setDescription(ticket.getDescription());
        existant.setPriorite(ticket.getPriorite());
        existant.setEquipement(trouverEquipement(ticket.getEquipement().getId()));
        existant.setDeclarant(trouverEmploye(ticket.getDeclarant().getId()));
        return ticketRepository.save(existant);
    }

    @Override
    public void supprimerTicket(Long id) {
        ticketRepository.delete(trouverTicket(id));
    }

    // RG4 : assigner un technicien passe un ticket OUVERT à ASSIGNE
    @Override
    @Transactional
    public Ticket assignerTechnicien(Long id, Long technicienId) {
        Ticket ticket = trouverTicket(id);
        if (ticket.getStatut() == StatutTicket.RESOLU) {
            throw new IllegalStateException("Ce ticket est déjà résolu");
        }
        ticket.setTechnicien(trouverTechnicien(technicienId));
        if (ticket.getStatut() == StatutTicket.OUVERT) {
            ticket.setStatut(StatutTicket.ASSIGNE);
        }
        return ticketRepository.save(ticket);
    }

    @Override
    @Transactional
    public Ticket changerStatut(Long id, StatutTicket statut) {
        Ticket ticket = trouverTicket(id);

        if (statut == StatutTicket.OUVERT) {
            ticket.setTechnicien(null);
        } else if (ticket.getTechnicien() == null) {
            throw new IllegalStateException("Assignez d'abord un technicien à ce ticket");
        }

        // RG5 : un ticket ne passe RESOLU que s'il a au moins une intervention
        if (statut == StatutTicket.RESOLU && ticket.getInterventions().isEmpty()) {
            throw new IllegalStateException("Enregistrez au moins une intervention avant de résoudre ce ticket");
        }

        ticket.setStatut(statut);
        ticket.setDateCloture(statut == StatutTicket.RESOLU ? LocalDate.now() : null);
        return ticketRepository.save(ticket);
    }

    @Override
    @Transactional
    public Ticket ajouterIntervention(Long id, Intervention intervention) {
        Ticket ticket = trouverTicket(id);
        if (ticket.getStatut() == StatutTicket.RESOLU) {
            throw new IllegalStateException("Ce ticket est déjà résolu");
        }
        intervention.setTechnicien(trouverTechnicien(intervention.getTechnicien().getId()));
        intervention.setTicket(ticket);
        ticket.getInterventions().add(intervention);
        return ticketRepository.save(ticket);
    }

    @Override
    @Transactional
    public Ticket supprimerIntervention(Long id, Long interventionId) {
        Ticket ticket = trouverTicket(id);
        // RG5 : un ticket résolu garde ses interventions
        if (ticket.getStatut() == StatutTicket.RESOLU) {
            throw new IllegalStateException("Ce ticket est déjà résolu");
        }
        boolean supprimee = ticket.getInterventions().removeIf(i -> i.getId().equals(interventionId));
        if (!supprimee) {
            throw new EntityNotFoundException(
                    "Intervention introuvable avec l'identifiant : " + interventionId);
        }
        return ticketRepository.save(ticket);
    }

    @Override
    public List<Ticket> obtenirTicketsParStatut(StatutTicket statut) {
        return ticketRepository.findByStatutOrderByDateCreationAsc(statut);
    }

    @Override
    public List<Object[]> compterTicketsParDepartement() {
        return ticketRepository.compterTicketsParDepartement();
    }

    @Override
    public List<Object[]> calculerDureeMoyenneParTechnicien() {
        return interventionRepository.calculerDureeMoyenneParTechnicien();
    }

    private Ticket trouverTicket(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Ticket introuvable avec l'identifiant : " + id));
    }

    private Equipement trouverEquipement(Long id) {
        return equipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Équipement introuvable avec l'identifiant : " + id));
    }

    private Employe trouverEmploye(Long id) {
        return employeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Employé introuvable avec l'identifiant : " + id));
    }

    private Technicien trouverTechnicien(Long id) {
        return technicienRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Technicien introuvable avec l'identifiant : " + id));
    }
}
