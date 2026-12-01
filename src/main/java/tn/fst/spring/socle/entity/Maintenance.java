package tn.fst.spring.socle.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import java.time.LocalDate;

@Entity
public class Maintenance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate datePrevue;

    private LocalDate dateRealisation;

    private int periodiciteJours;

    @Enumerated(EnumType.STRING)
    private StatutMaintenance statut;

    public boolean estEnRetard() {
        return statut == StatutMaintenance.PLANIFIEE && datePrevue.isBefore(LocalDate.now());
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
}
