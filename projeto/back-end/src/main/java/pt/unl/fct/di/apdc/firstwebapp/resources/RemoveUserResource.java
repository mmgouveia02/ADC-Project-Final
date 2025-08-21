package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.Response.Status;

import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;
import pt.unl.fct.di.apdc.firstwebapp.util.RemoveUserData;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

@Path("removeUser")
public class RemoveUserResource {

    private static final Logger LOG = Logger.getLogger(ChangeStateResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @DELETE
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response removeUser(@Context HttpHeaders headers, RemoveUserData data) {
        LOG.fine("State change attempt by someone....");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();


        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (!Permissions.hasPermission(requesterRole, "AccRemov")) {
            LOG.warning("User " + requesterUsername + " does not have permission to remove users.");
            return Response.status(Status.FORBIDDEN).entity("You do not have permission to remove users.").build();
        }
        if (data.targetUsername == null || data.targetUsername.isEmpty()) {
            LOG.warning("Target username is null or empty.");
            return Response.status(Status.BAD_REQUEST).entity("Target username must be provided.").build();
        }
        Key targetKey = userKeyFactory.newKey(data.targetUsername);
        Entity target = datastore.get(targetKey);
        if (target == null) {
            LOG.warning("Target user " + data.targetUsername + " not found.");
            return Response.status(Status.NOT_FOUND).entity("Target user not found.").build();
        }
        String targetRole = target.getString("role");
        if (targetRole.equals(requesterRole) || (targetRole.equals("SYSBO") || targetRole.equals("SYSADMIN"))) {
            LOG.warning("User " + data.targetUsername + " cannot be removed by " + requesterUsername + ".");
            return Response.status(Status.FORBIDDEN).entity("You cannot remove users from an equal or higher role.").build();
        }

        datastore.delete(targetKey);

        LOG.info("User " + data.targetUsername + " removed by " + requesterUsername + ".");
        return Response.ok("User removed successfully.").build();
    }

}