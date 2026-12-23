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
import tn.fst.spring.socle.entity.TypeEquipement;
import tn.fst.spring.socle.service.ITypeEquipementService;

import java.util.List;

@RestController
@RequestMapping("/api/types-equipement")
@RequiredArgsConstructor
public class TypeEquipementController {
    private final ITypeEquipementService typeEquipementService;

    @PostMapping
    public ResponseEntity<TypeEquipement> ajouterTypeEquipement(@Valid @RequestBody TypeEquipement typeEquipement) {
        return ResponseEntity.status(HttpStatus.CREATED).body(typeEquipementService.ajouterTypeEquipement(typeEquipement));
    }

    @GetMapping
    public ResponseEntity<List<TypeEquipement>> obtenirTousLesTypesEquipement() {
        return ResponseEntity.ok(typeEquipementService.obtenirTousLesTypesEquipement());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TypeEquipement> obtenirTypeEquipementParId(@PathVariable Long id) {
        return typeEquipementService.obtenirTypeEquipementParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<TypeEquipement> modifierTypeEquipement(@PathVariable Long id, @Valid @RequestBody TypeEquipement typeEquipement) {
        return ResponseEntity.ok(typeEquipementService.modifierTypeEquipement(id, typeEquipement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerTypeEquipement(@PathVariable Long id) {
        typeEquipementService.supprimerTypeEquipement(id);
        return ResponseEntity.noContent().build();
    }
}
