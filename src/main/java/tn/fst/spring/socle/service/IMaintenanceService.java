package tn.fst.spring.socle.service;
import tn.fst.spring.socle.entity.Maintenance;
import java.util.List;
import java.util.Optional;

public interface IMaintenanceService {
    Maintenance ajouterMaintenance(Maintenance maintenance);

    List<Maintenance> obtenirToutesLesMaintenances();

    Optional<Maintenance> obtenirMaintenanceParId(Long id);

    Maintenance modifierMaintenance(Long id, Maintenance maintenance);

    void supprimerMaintenance(Long id);

    List<Maintenance> obtenirMaintenancesEnRetard();

    Maintenance realiserMaintenance(Long id);
}
