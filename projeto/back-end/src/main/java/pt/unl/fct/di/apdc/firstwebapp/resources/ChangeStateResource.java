package pt.unl.fct.di.apdc.firstwebapp.resources;


import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.Datastore;
import com.google.cloud.datastore.DatastoreOptions;
import com.google.cloud.datastore.Entity;
import com.google.cloud.datastore.Key;
import com.google.cloud.datastore.KeyFactory;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.Response.Status;
import pt.unl.fct.di.apdc.firstwebapp.util.ChangeStateData;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

@Path("/changeState")
public class ChangeStateResource {

    private static final Logger LOG = Logger.getLogger(ChangeStateResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    private static final String USER_ROLE = "role";


    @PUT
    @Path("/activate")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response activateUser(@Context HttpHeaders headers, ChangeStateData data) {
        LOG.fine("Activation attempt by someone....");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "AccActiv")) {
            Key targetKey = userKeyFactory.newKey(data.targetUsername);
            Entity target = datastore.get(targetKey);

            if (target == null) {
                return Response.status(Status.NOT_FOUND).entity("Target user not found.").build();
            }

            // Atualizar o estado do usuário para ATIVADA
            Entity updatedTarget = Entity.newBuilder(target)
                    .set("state", "ATIVADA")
                    .build();
            datastore.update(updatedTarget);

            LOG.info("User " + data.targetUsername + " activated by " + requesterUsername);
            return Response.ok("User activated successfully.").build();
        } else {
            return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
        }

    }

    @PUT
    @Path("/deactivate")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response deactivateUser(@Context HttpHeaders headers, ChangeStateData data) {

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "AccDeactiv")) {
            Key targetKey = userKeyFactory.newKey(data.targetUsername);
            Entity target = datastore.get(targetKey);

            if (target == null) {
                return Response.status(Status.NOT_FOUND).entity("Target user not found.").build();
            }

            // Atualizar o estado do usuário para DESATIVADA
            Entity updatedTarget = Entity.newBuilder(target)
                    .set("state", "DESATIVADA")
                    .build();
            datastore.update(updatedTarget);

            LOG.info("User " + data.targetUsername + " deactivated by " + requesterUsername);
            return Response.ok("User deactivated successfully.").build();
        } else {
            return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
        }

    }


    @PUT
    @Path("/suspend")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response suspendUser(@Context HttpHeaders headers, ChangeStateData data) {

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "AccDeactiv")) {
            Key targetKey = userKeyFactory.newKey(data.targetUsername);
            Entity target = datastore.get(targetKey);

            if (target == null) {
                return Response.status(Status.NOT_FOUND).entity("Target user not found.").build();
            }

            // Atualizar o estado do usuário para DESATIVADA
            Entity updatedTarget = Entity.newBuilder(target)
                    .set("state", "SUSPENSA")
                    .build();
            datastore.update(updatedTarget);

            LOG.info("User " + data.targetUsername + " deactivated by " + requesterUsername);
            return Response.ok("User deactivated successfully.").build();
        } else {
            return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
        }

    }

    @PUT
    @Path("/requestRemoval")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response requestRemoval(@Context HttpHeaders headers) {

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "ReqAccRemov")) {
            if (requester == null) {
                return Response.status(Status.NOT_FOUND).entity("requester user not found.").build();
            }

            // Atualizar o estado do usuário para REMOÇÃO SOLICITADA
            Entity updatedTarget = Entity.newBuilder(requester)
                    .set("state", "AREMOVER")
                    .build();
            datastore.update(updatedTarget);

            LOG.info("User " + requesterUsername + " removal requested.");
            return Response.ok("User removal requested successfully.").build();
        } else {
            return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
        }

    }
}
