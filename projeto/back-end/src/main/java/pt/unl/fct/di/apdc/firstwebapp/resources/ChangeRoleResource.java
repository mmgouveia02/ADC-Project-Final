package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.Datastore;
import com.google.cloud.datastore.DatastoreOptions;
import com.google.cloud.datastore.Entity;
import com.google.cloud.datastore.Key;
import com.google.cloud.datastore.KeyFactory;
import com.google.gson.Gson;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.Response.Status;

import pt.unl.fct.di.apdc.firstwebapp.util.ChangeRoleData;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

@Path("/changeRole")
public class ChangeRoleResource {

    private static final Logger LOG = Logger.getLogger(ChangeRoleResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");
    private static final Gson gson = new Gson();

    private static final String USER_ROLE = "role";

    private static final List<String> roles = List.of("SYSADMIN", "SYSBO", "SMBO", "SGVBO", "SDVBO", "PRBO", "PO", "ADLU", "RU", "VU");

    @PUT
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response changeRole(@Context HttpHeaders headers, ChangeRoleData data) {
        LOG.fine("Role change attempt by someone....");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (requester == null) {
            LOG.warning("Requester user not found: " + requesterUsername);
            return Response.status(Response.Status.FORBIDDEN).entity("Requester user not found.").build();
        }

        // Verificar se o usuário tem permissão para mudar o role
        if (!Permissions.hasPermission(requesterRole, "ChangeRole")) {
            LOG.warning("User " + requesterUsername + " does not have permission to change roles.");
            return Response.status(Status.FORBIDDEN).entity("You do not have permission to change roles.").build();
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
        String targetRole = target.getString(USER_ROLE);
        if (targetRole.equals(requesterRole) || (targetRole.equals("SYSADMIN") && requesterRole.equals("SYSBO"))) {
            LOG.warning("User " + data.targetUsername + " cannot have their role changed by " + requesterUsername + ".");
            return Response.status(Status.FORBIDDEN).entity("You cannot change the role of users with an equal or higher role.").build();
        }

        // Verificar se o novo role é válido
        if (!roles.contains(data.role)) {
            LOG.warning("Invalid role: " + data.role);
            return Response.status(Status.BAD_REQUEST).entity("Invalid role specified.").build();
        }
        // Verificar se o usuário não está tentando mudar seu próprio role
        if (data.targetUsername.equals(requesterUsername)) {
            LOG.warning("User " + requesterUsername + " cannot change their own role.");
            return Response.status(Status.BAD_REQUEST).entity("You cannot change your own role.").build();
        }

        // Verificar se o usuário não está tentando mudar o role para o mesmo role
        if (targetRole.equals(data.role)) {
            LOG.warning("User " + data.targetUsername + " already has the role " + data.role + ".");
            return Response.status(Status.BAD_REQUEST).entity("Target user already has the specified role.").build();
        }


        // Atualizar o role do usuário
        Entity updatedTarget = Entity.newBuilder(target)
                .set(USER_ROLE, data.role)
                .build();
        datastore.update(updatedTarget);

        // --- FIX: Use requesterUsername from token which is guaranteed to exist ---
        LOG.info("Role of user " + data.targetUsername + " changed to " + data.role + " by " + requesterUsername);

        // --- FIX: Return a proper JSON object using Gson ---
        return Response.ok(gson.toJson(Map.of("success", true, "message", "Role changed successfully."))).build();
    }

}
