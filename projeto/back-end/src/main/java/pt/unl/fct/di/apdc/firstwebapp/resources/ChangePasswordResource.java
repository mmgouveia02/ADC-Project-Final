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

import org.apache.commons.codec.binary.Base64;
import org.apache.commons.codec.digest.DigestUtils;
import pt.unl.fct.di.apdc.firstwebapp.util.ChangePasswordData;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

@Path("/changePassword")
public class ChangePasswordResource {
    private static final Logger LOG = Logger.getLogger(ChangeAttributesResource.class.getName());

    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @PUT
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response changeAttributes(@Context HttpHeaders headers, ChangePasswordData data) {
        LOG.fine("Password change request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));

        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        String requesterPassword = requester.getString("password");

        if (data.newPWD == null || data.newPWD.isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST).entity("New password is empty.").build();
        }

        if (!data.newPWD.equals(data.confirmationPWD)) {
            return Response.status(Response.Status.BAD_REQUEST).entity("New password and confirmation don't match.").build();
        }

        if (!requesterPassword.equals(Base64.encodeBase64String(data.oldPWD.getBytes()))) {
            return Response.status(Response.Status.FORBIDDEN).entity("Old password is incorrect.").build();
        }

        Entity updatedTarget = Entity.newBuilder(requester)
                .set("password", Base64.encodeBase64String(data.newPWD.getBytes()))
                .build();
        datastore.update(updatedTarget);

        LOG.info("Password of user " + requesterUsername + " changed successfully.");
        return Response.ok("Password changed successfully.").build();
    }
}
