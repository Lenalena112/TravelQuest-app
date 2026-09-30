package com.travelquest.exception;

public class StepNotFoundException extends RuntimeException {

    public StepNotFoundException(String id) {
        super("Aucune étape trouvée avec l'identifiant " + id + ".");
    }
}
