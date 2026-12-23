package tn.fst.spring.socle.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tn.fst.spring.socle.entity.Intervention;
import tn.fst.spring.socle.entity.StatutTicket;
import tn.fst.spring.socle.entity.Ticket;
import tn.fst.spring.socle.service.ITicketService;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {
    private final ITicketService ticketService;

    @PostMapping
    public ResponseEntity<Ticket> ajouterTicket(@Valid @RequestBody Ticket ticket) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.ajouterTicket(ticket));
    }

    @GetMapping
    public ResponseEntity<List<Ticket>> obtenirTousLesTickets() {
        return ResponseEntity.ok(ticketService.obtenirTousLesTickets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> obtenirTicketParId(@PathVariable Long id) {
        return ticketService.obtenirTicketParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Ticket> modifierTicket(@PathVariable Long id, @Valid @RequestBody Ticket ticket) {
        return ResponseEntity.ok(ticketService.modifierTicket(id, ticket));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerTicket(@PathVariable Long id) {
        ticketService.supprimerTicket(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/technicien/{technicienId}")
    public ResponseEntity<Ticket> assignerTechnicien(@PathVariable Long id, @PathVariable Long technicienId) {
        return ResponseEntity.ok(ticketService.assignerTechnicien(id, technicienId));
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Ticket> changerStatut(@PathVariable Long id, @RequestParam StatutTicket statut) {
        return ResponseEntity.ok(ticketService.changerStatut(id, statut));
    }

    @PostMapping("/{id}/interventions")
    public ResponseEntity<Ticket> ajouterIntervention(
            @PathVariable Long id,
            @Valid @RequestBody Intervention intervention) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.ajouterIntervention(id, intervention));
    }

    @DeleteMapping("/{id}/interventions/{interventionId}")
    public ResponseEntity<Ticket> supprimerIntervention(@PathVariable Long id, @PathVariable Long interventionId) {
        return ResponseEntity.ok(ticketService.supprimerIntervention(id, interventionId));
    }

    @GetMapping("/recherche")
    public ResponseEntity<List<Ticket>> obtenirTicketsParStatut(@RequestParam StatutTicket statut) {
        return ResponseEntity.ok(ticketService.obtenirTicketsParStatut(statut));
    }

    @GetMapping("/par-departement")
    public ResponseEntity<List<Object[]>> compterTicketsParDepartement() {
        return ResponseEntity.ok(ticketService.compterTicketsParDepartement());
    }

    @GetMapping("/duree-moyenne")
    public ResponseEntity<List<Object[]>> calculerDureeMoyenneParTechnicien() {
        return ResponseEntity.ok(ticketService.calculerDureeMoyenneParTechnicien());
    }
}
