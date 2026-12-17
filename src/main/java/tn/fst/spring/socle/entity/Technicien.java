package tn.fst.spring.socle.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import jakarta.validation.constraints.NotNull;

@Entity
public class Technicien extends Personne {

    @NotNull(message = "La spécialité est obligatoire")
    @Enumerated(EnumType.STRING)
    private Specialite specialite;

    private String telephone;

    protected Technicien() {
    }

    //getters
    public Specialite getSpecialite() {
        return specialite;
    }
    public String getTelephone() {
        return telephone;
    }

    //setters
    public void setSpecialite(Specialite specialite) {
        this.specialite = specialite;
    }
    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }
}
