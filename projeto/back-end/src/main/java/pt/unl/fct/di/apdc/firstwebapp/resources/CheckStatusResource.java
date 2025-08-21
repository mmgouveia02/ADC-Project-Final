package pt.unl.fct.di.apdc.firstwebapp.resources;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import pt.unl.fct.di.apdc.firstwebapp.util.CheckStatusData;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

import java.util.logging.Logger;

@Path("/checkStatus")
public class CheckStatusResource {

    private static final Logger LOG = Logger.getLogger(CheckStatusResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @GET
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response checkStatus(@Context HttpHeaders headers, CheckStatusData data) {
        LOG.fine("List users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (data.targetUsername == null || data.targetUsername.isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST).entity("Target username is required.").build();
        }

        Entity targetUser = datastore.get(userKeyFactory.newKey(data.targetUsername));
        if (targetUser == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("Target user not found.").build();
        }

        if (Permissions.hasPermission(requesterRole, "VerifyAccStateFull")) {
            String targetUserState = targetUser.getString("state");
            return Response.ok(targetUserState).build();
        }

        if (Permissions.hasPermission(requesterRole, "VerifyAccStateEquivalent")) {
            if (!targetUser.getString("role").equals(requesterRole)) {
                LOG.info("Requester does not have permission to check activities for this user.");
                return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
            }

            String targetUserState = targetUser.getString("state");
            return Response.ok(targetUserState).build();
        }

        LOG.info("Requester does not have permission to check activities.");
        return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
    }
}
