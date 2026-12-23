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
import tn.fst.spring.socle.entity.Equipement;
import tn.fst.spring.socle.service.IEquipementService;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/equipements")
@RequiredArgsConstructor
public class EquipementController {
    private final IEquipementService equipementService;

    @PostMapping
    public ResponseEntity<Equipement> ajouterEquipement(@Valid @RequestBody Equipement equipement) {
        return ResponseEntity.status(HttpStatus.CREATED).body(equipementService.ajouterEquipement(equipement));
    }

    @GetMapping
    public ResponseEntity<List<Equipement>> obtenirTousLesEquipements() {
        return ResponseEntity.ok(equipementService.obtenirTousLesEquipements());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Equipement> obtenirEquipementParId(@PathVariable Long id) {
        return equipementService.obtenirEquipementParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Equipement> modifierEquipement(@PathVariable Long id, @Valid @RequestBody Equipement equipement) {
        return ResponseEntity.ok(equipementService.modifierEquipement(id, equipement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerEquipement(@PathVariable Long id) {
        equipementService.supprimerEquipement(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/garanties")
    public ResponseEntity<List<Equipement>> obtenirGarantiesExpirantAvant(@RequestParam LocalDate avant) {
        return ResponseEntity.ok(equipementService.obtenirGarantiesExpirantAvant(avant));
    }
}
