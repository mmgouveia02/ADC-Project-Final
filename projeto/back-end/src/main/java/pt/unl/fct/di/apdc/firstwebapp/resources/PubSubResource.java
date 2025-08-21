package pt.unl.fct.di.apdc.firstwebapp.resources;
import com.google.cloud.datastore.*;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import pt.unl.fct.di.apdc.firstwebapp.util.NotificationData;

import java.util.logging.Logger;


@Path("/pubsub")
public class PubSubResource {

    private static final Logger LOG = Logger.getLogger(PubSubResource.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final Gson gson = new Gson();

    @POST
    @Path("notifications")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response receiveMessage(String data) {
        if (data == null || data.isEmpty()) {
            LOG.warning("Received invalid PubSub message.");
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        try {
            JsonObject envelope = JsonParser.parseString(data).getAsJsonObject();
            JsonObject message = envelope.getAsJsonObject("message");
            if (message == null || !message.has("data")) {
                LOG.warning("Missing 'message.data' in PubSub payload.");
                return Response.status(Response.Status.BAD_REQUEST).build();
            }
            String encoded = message.get("data").getAsString();
            String decoded = new String(java.util.Base64.getDecoder().decode(encoded));
            NotificationData notification = gson.fromJson(decoded, NotificationData.class);

            Key key = datastore.allocateId(datastore.newKeyFactory().setKind("Notification").newKey());
            Entity entity = Entity.newBuilder(key)
                    .set("userId", notification.userId)
                    .set("title", notification.title)
                    .set("message", notification.message)
                    .set("read", notification.read)
                    .set("timestamp", notification.timestamp)
                    .set("fetched", notification.fetched)
                    .build();

            datastore.put(entity);
            LOG.info("Notification stored for user: " + notification.userId);
            return Response.ok().build();
        } catch (Exception e) {
            LOG.severe("Error processing PubSub message: " + e.getMessage());
            return Response.serverError().build();
        }
    }
}
