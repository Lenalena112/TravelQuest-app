package com.travelquest.exception;

public class TripNotFoundException extends RuntimeException {

    public TripNotFoundException(String id) {
        super("Aucun voyage trouvé avec l'identifiant " + id + ".");
    }
}
