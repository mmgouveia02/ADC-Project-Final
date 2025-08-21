package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;
import com.google.common.reflect.TypeToken;
import com.google.gson.Gson;
import java.lang.reflect.Type;
import java.time.LocalDate;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;
import jakarta.ws.rs.core.HttpHeaders;
import pt.unl.fct.di.apdc.firstwebapp.util.*;


@Path("/notifications")
public class NotificationResource {
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private final Gson gson = new Gson();
    private static final Logger LOG = Logger.getLogger(NotificationResource.class.getName());
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");


    @GET
    @Path("/")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getNotifications(@Context HttpHeaders headers) {
        String authorizationHeader = headers.getHeaderString("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return Response.status(Response.Status.UNAUTHORIZED).entity("Authorization header must be provided and start with Bearer.").build();
        }
        String token = authorizationHeader.substring("Bearer ".length());

        DecodedJWT decodedToken;

        try {
            decodedToken = JWTUtil.validateToken(token);
        } catch (JWTVerificationException e) {
            LOG.warning("Invalid JWT token: " + e.getMessage());
            return Response.status(Response.Status.FORBIDDEN).entity("Invalid or expired token.").build();
        }

        // Get the JWT ID (jti) from the decoded token
        String jwtId = decodedToken.getId();
        if (jwtId == null) {
            // This scenario should ideally not happen if your JWTUtil consistently adds JTI
            LOG.warning("JWT missing JTI claim during attribute change request.");
            return Response.status(Response.Status.FORBIDDEN).entity("Invalid token: missing ID.").build();
        }

        // Check if the token is blacklisted
        Key blacklistedKey = datastore.newKeyFactory().setKind("BlacklistedToken").newKey(jwtId);
        Entity blacklistedToken = datastore.get(blacklistedKey);

        if (blacklistedToken != null) {
            LOG.warning("Attempt to use blacklisted token with JTI: " + jwtId);
            return Response.status(Response.Status.FORBIDDEN).entity("Token has been invalidated (blacklisted).").build();
        }

        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("Notification")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("userId", requesterUsername),
                                StructuredQuery.PropertyFilter.eq("fetched", false)
                )
                )
                .setOrderBy(StructuredQuery.OrderBy.desc("timestamp"))
                .build();

        QueryResults<Entity> results = datastore.run(query);
        List<Map<String, Object>> notifications = new ArrayList<>();

        while (results.hasNext()) {
            Entity e = results.next();
            Map<String, Object> n = new LinkedHashMap<>();
            n.put("title", e.getString("title"));
            n.put("message", e.getString("message"));
            n.put("timestamp", e.getLong("timestamp"));
            n.put("read", e.getBoolean("read"));
            n.put("id", e.getKey().getId());
            notifications.add(n);

        }

        return Response.ok(gson.toJson(notifications)).build();
    }

    @POST
    @Path("/{id}/read")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response markAsRead(@Context HttpHeaders headers, @PathParam("id") long id) {
        String authorizationHeader = headers.getHeaderString("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return Response.status(Response.Status.UNAUTHORIZED).entity("Authorization header must be provided and start with Bearer.").build();
        }
        String token = authorizationHeader.substring("Bearer ".length());

        DecodedJWT decodedToken;

        try {
            decodedToken = JWTUtil.validateToken(token);
        } catch (JWTVerificationException e) {
            LOG.warning("Invalid JWT token: " + e.getMessage());
            return Response.status(Response.Status.FORBIDDEN).entity("Invalid or expired token.").build();
        }

        // Get the JWT ID (jti) from the decoded token
        String jwtId = decodedToken.getId();
        if (jwtId == null) {
            // This scenario should ideally not happen if your JWTUtil consistently adds JTI
            LOG.warning("JWT missing JTI claim during attribute change request.");
            return Response.status(Response.Status.FORBIDDEN).entity("Invalid token: missing ID.").build();
        }

        // Check if the token is blacklisted
        Key blacklistedKey = datastore.newKeyFactory().setKind("BlacklistedToken").newKey(jwtId);
        Entity blacklistedToken = datastore.get(blacklistedKey);

        if (blacklistedToken != null) {
            LOG.warning("Attempt to use blacklisted token with JTI: " + jwtId);
            return Response.status(Response.Status.FORBIDDEN).entity("Token has been invalidated (blacklisted).").build();
        }

        Key key = datastore.newKeyFactory().setKind("Notification").newKey(id);
        Entity notification = datastore.get(key);

        if (notification == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("Notification not found").build();
        }

        Entity updated = Entity.newBuilder(notification)
                .set("fetched", true)
                .set("read", true)
                .build();

        datastore.put(updated);

        return Response.ok().entity("Notification marked as read").build();
    }
}
