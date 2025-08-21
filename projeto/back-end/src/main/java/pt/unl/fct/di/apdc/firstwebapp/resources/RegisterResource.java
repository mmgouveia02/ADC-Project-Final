package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.logging.Level;
import java.util.logging.Logger;

import com.google.api.core.ApiFuture;
import com.google.cloud.datastore.*;
import com.google.cloud.pubsub.v1.Publisher;
import com.google.protobuf.ByteString;
import com.google.pubsub.v1.PubsubMessage;
import com.google.pubsub.v1.TopicName;
import org.apache.commons.codec.binary.Base64;
import org.apache.commons.codec.digest.DigestUtils;

import com.google.cloud.Timestamp;
import com.google.gson.Gson;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;
import pt.unl.fct.di.apdc.firstwebapp.util.NotificationData;
import pt.unl.fct.di.apdc.firstwebapp.util.RegisterData;

@Path("/register")
public class RegisterResource {

	private static final Logger LOG = Logger.getLogger(RegisterResource.class.getName());
	private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
	private static final KeyFactory partnerKeyFactory = datastore.newKeyFactory().setKind("Partner");

	private final Gson g = new Gson();


	public RegisterResource() {}	// Default constructor, nothing to do

	private void registerUser(RegisterData data, String role) {
		Key userKey = generateUniqueID(data);
		//Key userKey = (datastore.get(userKey);

		Entity user = Entity.newBuilder(userKey)
				//.set("username", data.uName)
				.set("ID", data.ID)
				.set("email", data.email)
				.set("password", Base64.encodeBase64String(data.PWD.getBytes()))
				.set("role", role)
				.set("state", "DESATIVADA")
				.set("profile", "PUBLICO")
				.set("user_creation_time", Timestamp.now())
				.build();

		datastore.add(user);
	}

	private Key generateUniqueID(RegisterData data) {
		int id;
		Key userKey;
		do {
			id = 100000000 + (int) (Math.random() * 900000000); // Generate a random 9-digit number
			String idString = String.format("%09d", id); // Ensure it is 9 digits
			data.ID = idString; // Set the ID in the data object
			userKey = datastore.newKeyFactory().setKind("User").newKey(data.uName);
		} while (datastore.get(userKey) != null); // Ensure the ID is unique
		return userKey;
	}

	@POST
	@Path("RU")
	@Consumes(MediaType.APPLICATION_JSON)
	public Response registerRegularUser(RegisterData data) {
		LOG.fine("Attempt to register regular user (RU): " + data.uName);

		String reg = data.validRURegistration();
		if(!reg.equals("valid"))
			return Response.status(Status.BAD_REQUEST).entity(reg).build();

		try {
			registerUser(data, "RU");
			LOG.info("RU registered " + data.uName);

			return Response.ok().build();
		}
		catch(DatastoreException e) {
			LOG.log(Level.ALL, e.toString());
			return Response.status(Status.BAD_REQUEST).entity(e.getReason()).build();
		}
	}

	@POST
	@Path("ADLU")
	@Consumes(MediaType.APPLICATION_JSON)
	public Response registerLandOwner(RegisterData data) {
		LOG.fine("Attempt to register land owner (ADLU): " + data.uName);

        String reg = data.validRURegistration();

		if(!reg.equals("valid"))
			return Response.status(Status.BAD_REQUEST).entity(reg).build();

		try {
			registerUser(data, "ADLU");
			LOG.info("ADLU registered " + data.uName);

			return Response.ok().build();
		}
		catch(DatastoreException e) {
			LOG.log(Level.ALL, e.toString());
			return Response.status(Status.BAD_REQUEST).entity(e.getReason()).build();
		}
	}

	@POST
	@Path("PO")
	@Consumes(MediaType.APPLICATION_JSON)
	public Response registerPartnerOperator(RegisterData data) {
		LOG.fine("Attempt to register partner operator (PO): " + data.uName);

		String reg = data.validPORegistration();
		if(!reg.equals("valid"))
			return Response.status(Status.BAD_REQUEST).entity(reg).build();

		Entity partner = datastore.get(partnerKeyFactory.newKey(data.partner));
		if (partner == null) {
			return Response.status(Response.Status.BAD_REQUEST).entity("Partner does not exist.").build();
		}

		try {
			Key userKey = generateUniqueID(data);

			Entity user = Entity.newBuilder(userKey)
					.set("ID", data.ID)
					.set("email", data.email)
					.set("password", Base64.encodeBase64String(data.PWD.getBytes()))
					.set("fullName", data.fullName)
					.set("partner", "UNLINKED")
					.set("phone", data.phone)
					.set("role", "PO")
					.set("state", "DESATIVADA")
					.set("profile", "PUBLICO")
					.set("approved", false)
					.set("user_creation_time", Timestamp.now())
					.build();

			datastore.add(user);
			LOG.info("PO registered " + data.uName);

			// Create a request for approval and saving it to the datastore
			Key requestKey = datastore.newKeyFactory().setKind("ApprovalRequest").newKey(data.uName);
			Entity request = Entity.newBuilder(requestKey)
					.set("partner", data.partner)
					.set("request_time", Timestamp.now())
					.build();

			datastore.add(request);
			LOG.info("Approval request created for " + data.uName);
			// Notify the partner representative about the new request
			String representativeName = partner.getString("representativeName");
			try {
				Gson gson = new Gson();
				TopicName topicName = TopicName.of("adc-projeto-463122", "notifications");
				Publisher publisher = Publisher.newBuilder(topicName).build();
				NotificationData event = new NotificationData(representativeName,
						"You have a new approval request!", "You have a new approval request from a partner operator claiming he is from your company "
				+ "go to your approvals tab to verify their claim!");
				String eventJson = gson.toJson(event);

				PubsubMessage message = PubsubMessage.newBuilder()
						.setData(ByteString.copyFromUtf8(eventJson)).build();

				ApiFuture<String> messageIdFuture = publisher.publish(message);
				String messageId = messageIdFuture.get();
				LOG.info("Published notification with ID: " + messageId);
				publisher.shutdown();
			} catch (Exception e) {
				return Response.status(Status.INTERNAL_SERVER_ERROR).entity("PubSub error detected").build();
			}
			return Response.ok().build();
		}
		catch(DatastoreException e) {
			LOG.log(Level.ALL, e.toString());
			return Response.status(Status.BAD_REQUEST).entity(e.getReason()).build();
		}
	}

}
