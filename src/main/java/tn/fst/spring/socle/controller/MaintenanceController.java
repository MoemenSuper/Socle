package tn.fst.spring.socle.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tn.fst.spring.socle.service.IMaintenanceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import tn.fst.spring.socle.entity.Maintenance;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/maintenances")
public class MaintenanceController {
    private final IMaintenanceService maintenanceService;

    public MaintenanceController(IMaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @PostMapping
    public ResponseEntity<Maintenance> ajouterMaintenance(@Valid @RequestBody Maintenance maintenance) {

        Maintenance nouvelleMaintenance = maintenanceService.ajouterMaintenance(maintenance);
        return ResponseEntity.status(HttpStatus.CREATED).body(nouvelleMaintenance);
    }

    @GetMapping
    public ResponseEntity<List<Maintenance>> obtenirToutesLesMaintenances() {
        List<Maintenance> maintenances = maintenanceService.obtenirToutesLesMaintenances();

        return ResponseEntity.ok(maintenances);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Maintenance> obtenirMaintenanceParId(
            @PathVariable Long id) {

        return maintenanceService.obtenirMaintenanceParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Maintenance> modifierMaintenance(
            @PathVariable Long id,
            @Valid @RequestBody Maintenance maintenance) {

        Maintenance maintenanceModifiee = maintenanceService.modifierMaintenance(id, maintenance);

        return ResponseEntity.ok(maintenanceModifiee);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerMaintenance(@PathVariable Long id) {

        maintenanceService.supprimerMaintenance(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/en-retard")
    public ResponseEntity<List<Maintenance>> obtenirMaintenancesEnRetard() {

        List<Maintenance> maintenances = maintenanceService.obtenirMaintenancesEnRetard();

        return ResponseEntity.ok(maintenances);
    }

    @PutMapping("/{id}/realisation")
    public ResponseEntity<Maintenance> realiserMaintenance(@PathVariable Long id) {

        Maintenance suivante = maintenanceService.realiserMaintenance(id);

        return ResponseEntity.ok(suivante);
    }

}
