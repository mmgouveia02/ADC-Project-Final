package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.HttpHeaders;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;

import jakarta.ws.rs.core.Context;
import pt.unl.fct.di.apdc.firstwebapp.util.UserDTO;

@Path("/listAccs")
public class ListUsersResource {

    private static final Logger LOG = Logger.getLogger(ListUsersResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @GET
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listUsers(@Context HttpHeaders headers) {
        LOG.fine("List users JWT request received.");
        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        Query<Entity> query;
        List<Object> users = new ArrayList<>();
        if (Permissions.hasPermission(requesterRole, "ListAccsFull")) {
            query = Query.newEntityQueryBuilder()
                    .setKind("User")
                    .build();
            users = getResult(query);
            return Response.ok(users).build();
        }
        if (Permissions.hasPermission(requesterRole, "ListAccsEquivalent")) {
            query = Query.newEntityQueryBuilder()
                    .setKind("User")
                    .setFilter(StructuredQuery.PropertyFilter.eq("role", requesterRole))
                    .build();
            users = getResult(query);
            return Response.ok(users).build();
        }
        if (Permissions.hasPermission(requesterRole, "ListAccsRU")) {
            query = Query.newEntityQueryBuilder()
                    .setKind("User")
                    .setFilter(StructuredQuery.CompositeFilter.and(
                            StructuredQuery.PropertyFilter.eq("role", "RU"),
                            StructuredQuery.PropertyFilter.eq("state", "ATIVADA"),
                            StructuredQuery.PropertyFilter.eq("profile", "PUBLICO")
                    ))
                    .build();
            users = getResult(query);
            return Response.ok(users).build();
        }

        LOG.info("Requester does not have permission to list users.");
        return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
    }

    private List<Object> getResult(Query<Entity> query) {
        QueryResults<Entity> results = datastore.run(query);
        List<Object> users = new ArrayList<>();
        while (results.hasNext()) {
            Entity user = results.next();
            users.add(new UserDTO(user));
        }
        return users;
    }

    @GET
    @Path("/active")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listActiveUsers(@Context HttpHeaders headers) {
        LOG.fine("List active users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (!Permissions.hasPermission(requesterRole, "ListActiveAccs")) {
            LOG.info("Requester does not have permission to list active users.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("state", "ATIVADA")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

    @GET
    @Path("/unactive")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listUnactiveUsers(@Context HttpHeaders headers) {
        LOG.fine("List unactive users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (!Permissions.hasPermission(requesterRole, "ListUnactiveAccs")) {
            LOG.info("Requester does not have permission to list unactive users.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("state", "DESATIVADA")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

    @GET
    @Path("/suspended")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listSuspendedUsers(@Context HttpHeaders headers) {
        LOG.fine("List suspended users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (!Permissions.hasPermission(requesterRole, "ListSuspAccs")) {
            LOG.info("Requester does not have permission to list suspended users.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("state", "SUSPENSA")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

    @GET
    @Path("/public")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listPublicUsers(@Context HttpHeaders headers) {
        LOG.fine("List public users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (!Permissions.hasPermission(requesterRole, "ListPubAccs")) {
            LOG.info("Requester does not have permission to list public users.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("profile", "PUBLICO")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

    @GET
    @Path("/private")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listPrivateUsers(@Context HttpHeaders headers) {
        LOG.fine("List private users request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }


        if (!Permissions.hasPermission(requesterRole, "ListPrivAccs")) {
            LOG.info("Requester does not have permission to list private users.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("profile", "PRIVADO")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

    @GET
    @Path("/toRemove")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response listToRemoveUsers(@Context HttpHeaders headers) {
        LOG.fine("List users to remove request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }

        if (!Permissions.hasPermission(requesterRole, "ListToRemoveAccs")) {
            LOG.info("Requester does not have permission to list users to remove.");
            return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
        }

        Query<Entity> query = Query.newEntityQueryBuilder()
                .setKind("User")
                .setFilter(StructuredQuery.CompositeFilter.and(
                        StructuredQuery.PropertyFilter.eq("state", "AREMOVER")
                ))
                .build();

        List<Object> users = getResult(query);
        return Response.ok(users).build();
    }

}