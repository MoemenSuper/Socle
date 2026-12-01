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
    
    private int periodciteJours;

    @Enumerated(EnumType.STRING)
    private StatutMaintenance statut;

    public boolean estenretard(){
        return statut == StatutMaintenance.PLANIFIEE && datePrevue.isBefore(LocalDate.now());
    }

}
