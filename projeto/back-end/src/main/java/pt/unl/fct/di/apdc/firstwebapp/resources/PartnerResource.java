package pt.unl.fct.di.apdc.firstwebapp.resources;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import pt.unl.fct.di.apdc.firstwebapp.util.*;

import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@Path("/partners")
public class PartnerResource {

    private static final Logger LOG = Logger.getLogger(ChangeAttributesResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");
    private static final KeyFactory partnerKeyFactory = datastore.newKeyFactory().setKind("Partner");

    @POST
    @Path("/register")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response registerPartner(@Context HttpHeaders headers, PartnerData data) {
        LOG.fine("Partner registration requested.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "ResgisterPartner")) {
            AttributeVerifier attributeVerifier = new AttributeVerifier();
            if (!attributeVerifier.isValidAttribute("partnerName", data.partnerName) ||
                !attributeVerifier.isValidAttribute("socialPurpose", data.socialPurpose) ||
                !attributeVerifier.isValidAttribute("address", data.address) ||
                !attributeVerifier.isValidAttribute("NIF", data.NIF) ||
                !attributeVerifier.isValidAttribute("EMAIL", data.EMAIL) ||
                !attributeVerifier.isValidAttribute("EMAIL2", data.EMAIL2) ||
                !attributeVerifier.isValidAttribute("PHONE1", data.PHONE1) ||
                !attributeVerifier.isValidAttribute("PHONE2", data.PHONE2) ||
                !attributeVerifier.isValidAttribute("website", data.website) ||
                !attributeVerifier.isValidAttribute("representativeName", data.representativeName)) {
                return Response.status(Response.Status.BAD_REQUEST).entity("Invalid partner data provided.").build();
            }
            Key representativeKey = userKeyFactory.newKey(data.representativeName);
            Entity representative = datastore.get(representativeKey);
            if (representative == null) {
                return Response.status(Response.Status.BAD_REQUEST).entity("Representative does not exist.").build();
            }
            if (!representative.getString("role").equals("PRBO")) {
                return Response.status(Response.Status.BAD_REQUEST).entity("Representative is not valid.").build();
            }

            // Chceck if partner already exists
            Entity partner = datastore.get(partnerKeyFactory.newKey(data.partnerName));
            if (partner != null) {
                return Response.status(Response.Status.BAD_REQUEST).entity("Partner already exists.").build();
            }

            partner = Entity.newBuilder(partnerKeyFactory.newKey(data.partnerName))
                    .set("partnerName", data.partnerName)
                    .set("socialPurpose", data.socialPurpose)
                    .set("address", data.address)
                    .set("NIF", data.NIF)
                    .set("EMAIL", data.EMAIL)
                    .set("EMAIL2", data.EMAIL2)
                    .set("PHONE1", data.PHONE1)
                    .set("PHONE2", data.PHONE2)
                    .set("website", data.website)
                    .set("representativeName", data.representativeName)
                    .build();
            datastore.put(partner);

            // register the partner in the representative's entity
            Entity updatedRepresentative = Entity.newBuilder(representative)
                    .set("partner", data.partnerName)
                    .build();
            datastore.update(updatedRepresentative);
            LOG.info("Partner registered successfully: " + data.partnerName);
            return Response.ok("Partner registered successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    @DELETE
    @Path("/unregister/{partnerName}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response unregisterPartner(@Context HttpHeaders headers, @PathParam("partnerName") String partnerName) {
        LOG.fine("Partner unregistration requested for: " + partnerName);

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "UnregisterPartner")) {
            Key partnerKey = partnerKeyFactory.newKey(partnerName);
            Entity partner = datastore.get(partnerKey);
            if (partner == null) {
                return Response.status(Response.Status.NOT_FOUND).entity("Partner not found.").build();
            }
            datastore.delete(partnerKey);
            return Response.ok("Partner unregistered successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    @GET
    @Path("/view/{partnerName}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response viewPartner(@Context HttpHeaders headers, @PathParam("partnerName") String partnerName) {
        LOG.fine("Partner details requested for: " + partnerName);

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        if (Permissions.hasPermission(requesterRole, "GetPartner")) {
            Key partnerKey = partnerKeyFactory.newKey(partnerName);
            Entity partner = datastore.get(partnerKey);
            if (partner == null) {
                return Response.status(Response.Status.NOT_FOUND).entity("Partner not found.").build();
            }
            PartnerData partnerData = new PartnerData(
                    partner.getString("partnerName"),
                    partner.getString("socialPurpose"),
                    partner.getString("address"),
                    partner.getString("NIF"),
                    partner.getString("EMAIL"),
                    partner.getString("EMAIL2"),
                    partner.getString("PHONE1"),
                    partner.getString("PHONE2"),
                    partner.getString("website"),
                    partner.getString("representativeName")
            );
            return Response.ok(partnerData).build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    @GET
    @Path("/search")
    @Produces(MediaType.APPLICATION_JSON)
    public Response searchPartners(@QueryParam("name") String name) {
        LOG.fine("Partner search requested with name substring: " + name);

        // Retrieve all partners
        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("Partner")
                .build();

        QueryResults<Entity> results = datastore.run(query);
        List<String> partnerNames = new ArrayList<>();
        results.forEachRemaining(entity -> {
            partnerNames.add(entity.getString("partnerName"));
        });

        // Filter partner names based on the substring if the input is not empty
        if (name != null && !name.isEmpty()) {
            String lowerCaseName = name.toLowerCase();
            partnerNames.removeIf(partnerName -> !partnerName.toLowerCase().contains(lowerCaseName));
        }

        return Response.ok(partnerNames).build();
    }

    @GET
    @Path("/listApprovalRequests")
    @Produces(MediaType.APPLICATION_JSON)
    public Response listApprovalRequests(@Context HttpHeaders headers) {
        LOG.fine("Listing approval requests for partners.");

        try {
            String authorizationHeader = headers.getHeaderString("Authorization");
            DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

            String requesterUsername = decodedToken.getSubject();
            String requesterRole = decodedToken.getClaim("role").asString();

            Key requesterKey = userKeyFactory.newKey(requesterUsername);
            Entity requester = datastore.get(requesterKey);

            if (Permissions.hasPermission(requesterRole, "ListApprovalRequests")) {
                Query<Entity> query = Query.newEntityQueryBuilder()
                        .setKind("Partner")
                        .setFilter(StructuredQuery.PropertyFilter.eq("representativeName", requesterUsername))
                        .build();

                QueryResults<Entity> results = datastore.run(query);
                List<String> partnerNames = new ArrayList<>();
                results.forEachRemaining(entity -> {
                    if (entity.contains("partnerName")) {
                        partnerNames.add(entity.getString("partnerName"));
                    }
                });

                if (partnerNames.isEmpty()) {
                    LOG.warning("No partners found for the requester: " + requesterUsername);
                    return Response.status(Response.Status.NOT_FOUND).entity("No partners found for the requester.").build();
                }

                List<AssociatePartnerData> approvalRequests = new ArrayList<>();

                for (String partnerName : partnerNames) {
                    Query<Entity> query2 = Query.newEntityQueryBuilder()
                            .setKind("ApprovalRequest")
                            .setFilter(StructuredQuery.PropertyFilter.eq("partner", partnerName))
                            .build();

                    QueryResults<Entity> results2 = datastore.run(query2);
                    results2.forEachRemaining(entity -> {
                        if (entity.contains("partner")) {
                            AssociatePartnerData partnerData = new AssociatePartnerData(
                                    entity.getKey().getName(),
                                    entity.getString("partner")
                            );
                            approvalRequests.add(partnerData);
                        }
                    });
                }

                if (approvalRequests.isEmpty()) {
                    LOG.warning("No approval requests found for partners: " + partnerNames);
                    return Response.status(Response.Status.NOT_FOUND).entity("No approval requests found.").build();
                }

                return Response.ok(approvalRequests).build();
            }
            return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
        } catch (Exception e) {
            LOG.severe("Error while listing approval requests: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("An unexpected error occurred. Please try again later.").build();
        }
    }

    // This method is for PRBOs to approve or reject partner operator registration requests
    @PUT
    @Path("/approvePartnerOperator")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response approvePartnerOperator(@Context HttpHeaders headers, AssociatePartnerData data) {
        LOG.fine("Approval request for partner operator received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "ApprovePartnerOperator")) {
            Key userKey = userKeyFactory.newKey(data.username);
            Entity user = datastore.get(userKey);
            if (user == null) {
                return Response.status(Response.Status.NOT_FOUND).entity("User not found.").build();
            }
            if (!user.getString("role").equals("PO")) {
                return Response.status(Response.Status.BAD_REQUEST).entity("User is not a valid partner operator.").build();
            }

            // Update the user's state to ACTIVE and approved to true
            Entity updatedUser = Entity.newBuilder(user)
                    .set("approved", true)
                    .set("partner", data.partnerName)
                    .set("state", "ATIVADA")
                    .build();
            datastore.update(updatedUser);

            // Remove the approval request
            Key requestKey = datastore.newKeyFactory().setKind("ApprovalRequest").newKey(data.username);
            datastore.delete(requestKey);

            return Response.ok("Partner operator approved successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    @PUT
    @Path("/rejectPartnerOperator")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response rejectPartnerOperator(@Context HttpHeaders headers, AssociatePartnerData data) {
        LOG.fine("Rejection request for partner operator received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);

        if (Permissions.hasPermission(requesterRole, "RejectPartnerOperator")) {
            Key userKey = userKeyFactory.newKey(data.username);
            Entity user = datastore.get(userKey);
            if (user == null) {
                return Response.status(Response.Status.NOT_FOUND).entity("User not found.").build();
            }
            if (!user.getString("role").equals("PO")) {
                return Response.status(Response.Status.BAD_REQUEST).entity("User is not a valid partner operator.").build();
            }

            Entity updatedUser = Entity.newBuilder(user)
                    .set("state", "AREMOVER")
                    .build();
            datastore.update(updatedUser);

            // Remove the approval request
            Key requestKey = datastore.newKeyFactory().setKind("ApprovalRequest").newKey(data.username);
            datastore.delete(requestKey);

            return Response.ok("Partner operator rejected successfully.").build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

    //list PO's for a partner
    @GET
    @Path("/listPartnerOperators")
    @Produces(MediaType.APPLICATION_JSON)
    public Response listPartnerOperators(@Context HttpHeaders headers) {
        LOG.fine("Listing partner operators for the partner for whom this user is the representative.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Key requesterKey = userKeyFactory.newKey(requesterUsername);
        Entity requester = datastore.get(requesterKey);
        String partnerName = requester.getString("partner");

        if (Permissions.hasPermission(requesterRole, "ListPartnerOperators")) {
            Query<Entity> query = Query.newEntityQueryBuilder()
                    .setKind("User")
                    .setFilter(StructuredQuery.PropertyFilter.eq("role", "PO"))
                    .build();

            QueryResults<Entity> results = datastore.run(query);
            List<String> partnerOperators = new ArrayList<>();
            while (results.hasNext()) {
                Entity po = results.next();
                if (po.getString("partner").equals(partnerName)) {
                    partnerOperators.add(po.getKey().getName());
                }
            }

            if (partnerOperators.isEmpty()) {
                return Response.status(Response.Status.NOT_FOUND).entity("No partner operators found for this partner.").build();
            }

            return Response.ok(partnerOperators).build();
        }
        return Response.status(Response.Status.FORBIDDEN).entity("Users does not have permissions").build();
    }

}
