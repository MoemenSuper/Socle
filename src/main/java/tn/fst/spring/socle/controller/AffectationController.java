package tn.fst.spring.socle.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tn.fst.spring.socle.service.IAffectationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import tn.fst.spring.socle.entity.Affectation;
import tn.fst.spring.socle.entity.Equipement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/affectations")
public class AffectationController {
    private final IAffectationService affectationService;

    public AffectationController(IAffectationService affectationService) {
        this.affectationService = affectationService;
    }

    @PostMapping
    public ResponseEntity<Affectation> ajouterAffectation(@Valid @RequestBody Affectation affectation) {

        Affectation nouvelleAffectation = affectationService.ajouterAffectation(affectation);
        return ResponseEntity.status(HttpStatus.CREATED).body(nouvelleAffectation);
    }

    @GetMapping
    public ResponseEntity<List<Affectation>> obtenirToutesLesAffectations() {
        List<Affectation> affectations = affectationService.obtenirToutesLesAffectations();

        return ResponseEntity.ok(affectations);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Affectation> obtenirAffectationParId(
            @PathVariable Long id) {

        return affectationService.obtenirAffectationParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Affectation> modifierAffectation(
            @PathVariable Long id,
            @Valid @RequestBody Affectation affectation) {

        Affectation affectationModifiee = affectationService.modifierAffectation(id, affectation);

        return ResponseEntity.ok(affectationModifiee);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerAffectation(@PathVariable Long id) {

        affectationService.supprimerAffectation(id);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/restitution")
    public ResponseEntity<Affectation> restituerEquipement(@PathVariable Long id) {

        Affectation affectation = affectationService.restituerEquipement(id);

        return ResponseEntity.ok(affectation);
    }

    @GetMapping("/equipement/{equipementId}")
    public ResponseEntity<List<Affectation>> obtenirHistoriqueEquipement(
            @PathVariable Long equipementId) {

        List<Affectation> historique = affectationService.obtenirHistoriqueEquipement(equipementId);

        return ResponseEntity.ok(historique);
    }

    @GetMapping("/employe/{employeId}/equipements")
    public ResponseEntity<List<Equipement>> obtenirEquipementsDetenusParEmploye(
            @PathVariable Long employeId) {

        List<Equipement> equipements = affectationService.obtenirEquipementsDetenusParEmploye(employeId);

        return ResponseEntity.ok(equipements);
    }

}
