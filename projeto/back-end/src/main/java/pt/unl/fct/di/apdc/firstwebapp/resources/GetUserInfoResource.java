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
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.TokenVerifier;
import pt.unl.fct.di.apdc.firstwebapp.util.UserDTO;

import java.util.logging.Logger;

@Path("/userInfo")
public class GetUserInfoResource {
    private static final Logger LOG = Logger.getLogger(GetUserInfoResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

    @GET
    @Path("")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response getUserInfo(@Context HttpHeaders headers) {
        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        // Get requester details from the decoded JWT
        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();
        Entity requester = datastore.get(userKeyFactory.newKey(requesterUsername));
        if (requester == null) {
            return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
        }
        Object user = new UserDTO(requester);

        return Response.ok(user).build();
    }

}
