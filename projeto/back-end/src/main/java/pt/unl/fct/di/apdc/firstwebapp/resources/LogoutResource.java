package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;


import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;


import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;


@Path("/logout")
public class LogoutResource {

    private static final Logger LOG = Logger.getLogger(LogoutResource.class.getName());

    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @POST
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response logout(@Context HttpHeaders headers) {
        LOG.fine("Logout request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return Response.status(Response.Status.UNAUTHORIZED).entity("Authorization header must be provided and start with Bearer.").build();
        }
        String token = authorizationHeader.substring("Bearer ".length());

        DecodedJWT decodedToken;
        try {
            decodedToken = JWTUtil.validateToken(token);
        } catch (JWTVerificationException e) {
            LOG.warning("Invalid JWT token during logout attempt: " + e.getMessage());
            // If the token is already invalid/expired, consider it a successful "logout"
            return Response.ok().entity("Logout successful (token was already invalid or expired).").build();
        }

        // Extract the JWT ID (jti) and expiration time
        String jwtId = decodedToken.getId();
        long expirationTime = decodedToken.getExpiresAt().getTime(); // Get expiration time in milliseconds

        if (jwtId == null) {
            return Response.status(Response.Status.BAD_REQUEST).entity("JWT does not contain an ID (jti) claim. Cannot blacklist.").build();
        }

        // Add the JWT ID to a blacklist in Datastore
        Key blacklistedTokenKey = datastore.newKeyFactory().setKind("BlacklistedToken").newKey(jwtId);
        Entity blacklistedToken = Entity.newBuilder(blacklistedTokenKey)
                .set("jti", jwtId)
                .set("expirationTime", expirationTime) // Store expiration for cleanup
                .build();

        try {
            datastore.put(blacklistedToken);
            LOG.info("JWT with JTI: " + jwtId + " blacklisted.");
        } catch (DatastoreException e) {
            LOG.severe("Error blacklisting JWT: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to blacklist token.").build();
        }

        return Response.ok().entity("Logout successful.").build();
    }

}
