package pt.unl.fct.di.apdc.firstwebapp.resources;

import jakarta.ws.rs.Path;


import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;
import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.Storage;
import com.google.cloud.storage.StorageOptions;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.glassfish.jersey.media.multipart.FormDataContentDisposition;
import org.glassfish.jersey.media.multipart.FormDataParam;
import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.Permissions;

import java.io.InputStream;
import java.util.logging.Logger;

@Path("/profilePicture")
public class ChangeProfilePictureResource {

    private static final Logger LOG = Logger.getLogger(ChangeProfilePictureResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");
    private static final Storage storage = StorageOptions.getDefaultInstance().getService();

    // Replace with your actual GCS bucket name
    private static final String BUCKET_NAME = "adc-projeto-463122-profile-pictures";

    @POST
    @Path("/upload")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    public Response uploadProfilePicture(
            @Context HttpHeaders headers,
            @FormDataParam("file") InputStream uploadedInputStream,
            @FormDataParam("file") FormDataContentDisposition fileDetail) {

        LOG.fine("Profile picture upload request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        // Check permissions: Only the user themselves or an admin should be able to upload their profile picture
        if (!Permissions.hasPermission(requesterRole, "ProfilePictureUpload") ) {
            return Response.status(Response.Status.FORBIDDEN).entity("User does not have permissions to upload profile picture.").build();
        }

        Key userKey = userKeyFactory.newKey(requesterUsername);
        Entity user = datastore.get(userKey);

        if (user == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("User not found.").build();
        }

        // Generate a unique filename for the image in GCS
        String fileName = "profile_pictures/" + requesterUsername + "_" + System.currentTimeMillis() + "_" + fileDetail.getFileName();
        String contentType = fileDetail.getType();

        try {
            // Upload to Google Cloud Storage
            BlobInfo blobInfo = storage.create(
                    BlobInfo.newBuilder(BUCKET_NAME, fileName)
                            .setContentType(contentType)
                            .setContentDisposition("inline")
                            .build(),
                    uploadedInputStream);

            String gcsPath = blobInfo.getMediaLink(); // Or use `String.format("https://storage.googleapis.com/%s/%s", BUCKET_NAME, fileName);`

            // Update user's profile picture URL in Datastore
            Transaction txn = datastore.newTransaction();
            try {
                Entity.Builder userBuilder = Entity.newBuilder(user);
                userBuilder.set("profilePictureURL", gcsPath);
                txn.update(userBuilder.build());
                txn.commit();
                LOG.info("Profile picture for " + requesterUsername + " uploaded to GCS and URL updated in Datastore.");
                return Response.ok().entity("{\"profilePictureURL\": \"" + gcsPath + "\"}").build();
            } catch (Exception e) {
                txn.rollback();
                LOG.severe("Error updating user's profile picture URL in Datastore: " + e.getMessage());
                return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to update profile picture URL.").build();
            }

        } catch (Exception e) {
            LOG.severe("Error uploading profile picture to GCS: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to upload profile picture.").build();
        }
    }

    @DELETE
    @Path("")
    @Produces(MediaType.APPLICATION_JSON)
    public Response deleteProfilePicture(@Context HttpHeaders headers) {
        LOG.fine("Profile picture deletion request received.");

        String authorizationHeader = headers.getHeaderString("Authorization");
        DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

        String requesterUsername = decodedToken.getSubject();
        String requesterRole = decodedToken.getClaim("role").asString();

        // Check permissions
        if (!Permissions.hasPermission(requesterRole, "ProfilePictureDelete")) {
            return Response.status(Response.Status.FORBIDDEN).entity("User does not have permissions to delete profile picture.").build();
        }

        Key userKey = userKeyFactory.newKey(requesterUsername);
        Entity user = datastore.get(userKey);

        if (user == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("User not found.").build();
        }

        String profilePictureURL = user.getString("profilePictureURL");

        if (profilePictureURL == null || profilePictureURL.isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST).entity("User does not have a profile picture to delete.").build();
        }

        try {
            // Extract the GCS object name from the URL
            // This assumes a standard GCS URL format, e.g., https://storage.googleapis.com/your-bucket/path/to/object
            String objectName = profilePictureURL.substring(profilePictureURL.indexOf(BUCKET_NAME + "/") + BUCKET_NAME.length() + 1);

            // Delete from Google Cloud Storage
            storage.delete(BUCKET_NAME, objectName);

            // Update user's profile picture URL in Datastore to null or empty
            Transaction txn = datastore.newTransaction();
            try {
                Entity.Builder userBuilder = Entity.newBuilder(user);
                userBuilder.remove("profilePictureURL"); // Remove the attribute
                txn.update(userBuilder.build());
                txn.commit();
                LOG.info("Profile picture for " + requesterUsername + " deleted from GCS and URL removed from Datastore.");
                return Response.ok("Profile picture deleted successfully.").build();
            } catch (Exception e) {
                txn.rollback();
                LOG.severe("Error removing profile picture URL from Datastore: " + e.getMessage());
                return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to remove profile picture URL.").build();
            }

        } catch (Exception e) {
            LOG.severe("Error deleting profile picture from GCS: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to delete profile picture from storage.").build();
        }
    }
}
