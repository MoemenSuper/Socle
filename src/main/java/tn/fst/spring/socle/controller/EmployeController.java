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
import tn.fst.spring.socle.entity.Employe;
import tn.fst.spring.socle.service.IEmployeService;

import java.util.List;

@RestController
@RequestMapping("/api/employes")
@RequiredArgsConstructor
public class EmployeController {
    private final IEmployeService employeService;

    @PostMapping
    public ResponseEntity<Employe> ajouterEmploye(@Valid @RequestBody Employe employe) {
        return ResponseEntity.status(HttpStatus.CREATED).body(employeService.ajouterEmploye(employe));
    }

    @GetMapping
    public ResponseEntity<List<Employe>> obtenirTousLesEmployes() {
        return ResponseEntity.ok(employeService.obtenirTousLesEmployes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employe> obtenirEmployeParId(@PathVariable Long id) {
        return employeService.obtenirEmployeParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employe> modifierEmploye(@PathVariable Long id, @Valid @RequestBody Employe employe) {
        return ResponseEntity.ok(employeService.modifierEmploye(id, employe));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerEmploye(@PathVariable Long id) {
        employeService.supprimerEmploye(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/departement/{departementId}")
    public ResponseEntity<List<Employe>> obtenirEmployesParDepartement(@PathVariable Long departementId) {
        return ResponseEntity.ok(employeService.obtenirEmployesParDepartement(departementId));
    }
}
