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
import org.springframework.web.bind.annotation.RestController;
import tn.fst.spring.socle.entity.Departement;
import tn.fst.spring.socle.service.IDepartementService;

import java.util.List;

@RestController
@RequestMapping("/api/departements")
@RequiredArgsConstructor
public class DepartementController {
    private final IDepartementService departementService;

    @PostMapping
    public ResponseEntity<Departement> ajouterDepartement(@Valid @RequestBody Departement departement) {
        return ResponseEntity.status(HttpStatus.CREATED).body(departementService.ajouterDepartement(departement));
    }

    @GetMapping
    public ResponseEntity<List<Departement>> obtenirTousLesDepartements() {
        return ResponseEntity.ok(departementService.obtenirTousLesDepartements());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Departement> obtenirDepartementParId(@PathVariable Long id) {
        return departementService.obtenirDepartementParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Departement> modifierDepartement(@PathVariable Long id, @Valid @RequestBody Departement departement) {
        return ResponseEntity.ok(departementService.modifierDepartement(id, departement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerDepartement(@PathVariable Long id) {
        departementService.supprimerDepartement(id);
        return ResponseEntity.noContent().build();
    }
}
