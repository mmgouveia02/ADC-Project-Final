package pt.unl.fct.di.apdc.firstwebapp.util;

import com.google.cloud.datastore.Entity;
import com.google.cloud.datastore.Key;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;

import com.google.cloud.datastore.*;

public class TokenVerifier {
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();

    public static Entity validateToken(String tokenHeader) {
        if (tokenHeader == null || !tokenHeader.startsWith("Bearer ")) {
            throw new WebApplicationException("Missing or invalid Authorization header.", Response.Status.UNAUTHORIZED);
        }

        String tokenID = tokenHeader.substring("Bearer ".length());
        Key tokenKey = datastore.newKeyFactory().setKind("Token").newKey(tokenID);
        Entity tokenEntity = datastore.get(tokenKey);

        if (tokenEntity == null) {
            throw new WebApplicationException("Invalid token.", Response.Status.UNAUTHORIZED);
        }

        long expiration = tokenEntity.getLong("finishData");
        if (System.currentTimeMillis() > expiration) {
            throw new WebApplicationException("Token expired.", Response.Status.UNAUTHORIZED);
        }

        return tokenEntity;
    }
}
