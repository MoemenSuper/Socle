package tn.fst.spring.socle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import tn.fst.spring.socle.entity.StatutTicket;
import tn.fst.spring.socle.entity.Ticket;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByStatutOrderByDateCreationAsc(StatutTicket statut);

    @Query("SELECT e.departement.nom, COUNT(t) FROM Ticket t JOIN t.declarant e GROUP BY e.departement.nom")
    List<Object[]> compterTicketsParDepartement();
}
