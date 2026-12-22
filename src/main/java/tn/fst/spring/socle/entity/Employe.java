package tn.fst.spring.socle.entity;

import jakarta.persistence.Entity;

@Entity
public class Employe extends Personne {

    private String matricule;
    private String poste;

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
}
