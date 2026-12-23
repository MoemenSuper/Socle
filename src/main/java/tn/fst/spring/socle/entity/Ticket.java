package tn.fst.spring.socle.entity;


import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
public class Ticket {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le titre est obligatoire")
    private String titre;

    private String description;

    private LocalDate dateCreation;

    private LocalDate dateCloture;

    @NotNull(message = "La priorité est obligatoire")
    @Enumerated(EnumType.STRING)
    private Priorite priorite;

    @Enumerated(EnumType.STRING)
    private StatutTicket statut;

    @NotNull(message = "L'équipement est obligatoire")
    @ManyToOne
    private Equipement equipement;

    @NotNull(message = "Le déclarant est obligatoire")
    @ManyToOne
    private Employe declarant;

    @ManyToOne
    private Technicien technicien;

    // Composition : supprimer un ticket supprime ses interventions
    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Intervention> interventions = new ArrayList<>();
}
