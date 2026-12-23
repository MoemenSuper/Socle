package tn.fst.spring.socle.entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Intervention {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "La date est obligatoire")
    private LocalDate dateIntervention;

    @Positive(message = "La durée doit être un nombre positif")
    private int dureeMinutes;

    private String description;

    @NotNull(message = "Le technicien est obligatoire")
    @ManyToOne
    private Technicien technicien;

    // Coupe la boucle JSON ticket -> interventions -> ticket
    @JsonIgnore
    @ManyToOne
    private Ticket ticket;
}
