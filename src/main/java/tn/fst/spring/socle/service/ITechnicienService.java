package tn.fst.spring.socle.service;

import tn.fst.spring.socle.entity.Technicien;

import java.util.List;
import java.util.Optional;

public interface ITechnicienService {

    Technicien ajouterTechnicien(Technicien technicien);

    List<Technicien> obtenirTousLesTechniciens();

    Optional<Technicien> obtenirTechnicienParId(Long id);

    Technicien modifierTechnicien(Long id, Technicien technicien);

    void supprimerTechnicien(Long id);
}