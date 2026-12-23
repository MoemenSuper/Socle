package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.Intervention;
import tn.fst.spring.socle.entity.StatutTicket;
import tn.fst.spring.socle.entity.Ticket;

import java.util.List;
import java.util.Optional;

public interface ITicketService {
    Ticket ajouterTicket(Ticket ticket);

    List<Ticket> obtenirTousLesTickets();

    Optional<Ticket> obtenirTicketParId(Long id);

    Ticket modifierTicket(Long id, Ticket ticket);

    void supprimerTicket(Long id);

    Ticket assignerTechnicien(Long id, Long technicienId);

    Ticket changerStatut(Long id, StatutTicket statut);

    Ticket ajouterIntervention(Long id, Intervention intervention);

    Ticket supprimerIntervention(Long id, Long interventionId);

    List<Ticket> obtenirTicketsParStatut(StatutTicket statut);

    List<Object[]> compterTicketsParDepartement();

    List<Object[]> calculerDureeMoyenneParTechnicien();
}
