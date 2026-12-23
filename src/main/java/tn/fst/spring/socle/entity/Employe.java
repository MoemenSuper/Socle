package tn.fst.spring.socle.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
public class Employe extends Personne {

    // RG1 : le matricule est unique
    @NotBlank(message = "Le matricule est obligatoire")
    @Column(unique = true)
    private String matricule;

    private String poste;

    @NotNull(message = "Le département est obligatoire")
    @ManyToOne
    private Departement departement;

    public String getMatricule() {
        return matricule;
    }

    public void setMatricule(String matricule) {
        this.matricule = matricule;
    }

    public String getPoste() {
        return poste;
    }

    public void setPoste(String poste) {
        this.poste = poste;
    }

    public Departement getDepartement() {
        return departement;
    }

    public void setDepartement(Departement departement) {
        this.departement = departement;
    }
}
