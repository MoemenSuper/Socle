package tn.fst.spring.socle.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import java.time.LocalDate;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Entity
public class Maintenance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "La date est obligatoire")
    private LocalDate datePrevue;

    private LocalDate dateRealisation;
    @Positive(message = "La périodicité doit être un nombre positif")
    private int periodiciteJours;
    @NotNull(message = "Le statut est obligatoire")
    @Enumerated(EnumType.STRING)
    private StatutMaintenance statut;

    @NotNull(message = "L'équipement est obligatoire")
    @ManyToOne
    private Equipement equipement;

    @NotNull(message = "Le technicien est obligatoire")
    @ManyToOne
    private Technicien technicien;

    public boolean estEnRetard() {
        return datePrevue != null && statut == StatutMaintenance.PLANIFIEE && datePrevue.isBefore(LocalDate.now());
    }

    public Long getId() {
        return id;
    }

    public LocalDate getDatePrevue() {
        return datePrevue;
    }

    public void setDatePrevue(LocalDate datePrevue) {
        this.datePrevue = datePrevue;
    }

    public LocalDate getDateRealisation() {
        return dateRealisation;
    }

    public void setDateRealisation(LocalDate dateRealisation) {
        this.dateRealisation = dateRealisation;
    }

    public int getPeriodiciteJours() {
        return periodiciteJours;
    }

    public void setPeriodiciteJours(int periodiciteJours) {
        this.periodiciteJours = periodiciteJours;
    }

    public StatutMaintenance getStatut() {
        return statut;
    }

    public void setStatut(StatutMaintenance statut) {
        this.statut = statut;
    }

    public Equipement getEquipement() {
        return equipement;
    }

    public void setEquipement(Equipement equipement) {
        this.equipement = equipement;
    }

    public Technicien getTechnicien() {
        return technicien;
    }

    public void setTechnicien(Technicien technicien) {
        this.technicien = technicien;
    }
}
