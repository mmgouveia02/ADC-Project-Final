package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.Map;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;


import pt.unl.fct.di.apdc.firstwebapp.util.*;


@Path("/updateAccount")
public class ChangeAttributesResource {

    private static final Logger LOG = Logger.getLogger(ChangeAttributesResource.class.getName());

    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @PUT
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response updateAccount(@Context HttpHeaders headers, ChangeAttributesData data) {
        LOG.fine("Attribute change request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "AccUpdate")) {
            AttributeVerifier attributeVerifier = new AttributeVerifier();
            Entity.Builder updatedUser = Entity.newBuilder(requester);
            for (Map.Entry<String, String> entry : data.attributes.entrySet()) {
                String attr = entry.getKey();
                String value = entry.getValue();
                if (!attributeVerifier.isValidAttribute(attr, value)) {
                    return Response.status(Response.Status.BAD_REQUEST).entity("Invalid attribute: " + attr).build();
                }
                updatedUser.set(attr, value);
            }
            datastore.update(updatedUser.build());
            return Response.ok("Attributes updated successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    // This method is for SYSADMINs to associate a user with a certain partner
    @PUT
    @Path("/associatePartner")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response associatePartner(@Context HttpHeaders headers, AssociatePartnerData data) {
        LOG.fine("Associate partner request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "associatePartner")) {
            Key userKey = userKeyFactory.newKey(data.username);
            Entity target = datastore.get(userKey);
            if (target == null) {
                return Response.status(Response.Status.NOT_FOUND).entity("User not found.").build();
            }
            target = Entity.newBuilder(target)
                    .set("partner", data.partnerName)
                    .build();
            datastore.update(target);
            return Response.ok("User associated with partner successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

}