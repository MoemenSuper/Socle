package tn.fst.spring.socle.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import tn.fst.spring.socle.entity.Technicien;
import tn.fst.spring.socle.service.ITechnicienService;

import java.util.List;

@RestController
@RequestMapping("/api/techniciens")
public class TechnicienController {

    private final ITechnicienService technicienService;

    public TechnicienController(ITechnicienService technicienService) {
        this.technicienService = technicienService;
    }

    @PostMapping
    public ResponseEntity<Technicien> ajouterTechnicien(@Valid @RequestBody Technicien technicien) {
        return ResponseEntity.ok(technicienService.ajouterTechnicien(technicien));
    }

    @GetMapping
    public ResponseEntity<List<Technicien>> obtenirTousLesTechniciens() {
        return ResponseEntity.ok(technicienService.obtenirTousLesTechniciens());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Technicien> obtenirTechnicienParId(@PathVariable Long id) {
        return technicienService.obtenirTechnicienParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Technicien> modifierTechnicien(
            @PathVariable Long id,
            @Valid @RequestBody Technicien technicien) {
        return ResponseEntity.ok(technicienService.modifierTechnicien(id, technicien));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerTechnicien(@PathVariable Long id) {
        technicienService.supprimerTechnicien(id);
        return ResponseEntity.noContent().build();
    }
}
