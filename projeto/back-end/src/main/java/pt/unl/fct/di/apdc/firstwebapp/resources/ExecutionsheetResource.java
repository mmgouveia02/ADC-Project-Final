package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.io.InputStream;
import java.lang.reflect.Type;
import java.time.LocalDate;
import java.util.*;
import java.util.logging.Level;
import java.util.logging.Logger;

import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.api.core.ApiFuture;
import com.google.cloud.datastore.*;
import com.google.cloud.storage.Blob;
import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.Storage;
import com.google.cloud.storage.StorageOptions;
import com.google.common.reflect.TypeToken;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.cloud.storage.Acl;

import com.google.cloud.pubsub.v1.Publisher;
import com.google.pubsub.v1.*;
import com.google.pubsub.v1.PubsubMessage;
import com.google.pubsub.v1.TopicName;
import com.google.protobuf.ByteString;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import jakarta.ws.rs.core.Response.Status;
import org.glassfish.jersey.media.multipart.FormDataContentDisposition;
import org.glassfish.jersey.media.multipart.FormDataParam;
import pt.unl.fct.di.apdc.firstwebapp.util.*;

import static org.json.XMLTokener.entity;

@Path("/executionsheet")
public class ExecutionsheetResource {

	private static final Logger LOG = Logger.getLogger(ExecutionsheetResource.class.getName());

	private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
	private static final KeyFactory executionsheetKeyFactory = datastore.newKeyFactory().setKind("Executionsheet");
	private static final KeyFactory worksheetKeyFactory = datastore.newKeyFactory().setKind("Worksheet");
	private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");
	private static final KeyFactory assignedOpKeyFactory = datastore.newKeyFactory().setKind("AssignedOp");

	private static final Storage storage = StorageOptions.getDefaultInstance().getService(); // Added for GCS operations
	private static final String ACTIVITY_PICTURES_BUCKET_NAME = "adc-projeto-463122-activity-pictures"; // New GCS bucket for activity pictures

	private static final List<String> roles = List.of("SYSADMIN", "SYSBO", "SMBO", "SGVBO", "SDVBO", "PRBO", "PO",
			"ADLU", "RU", "VU");

	@POST
	@Path("/create")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response createExecutionsheet(@Context HttpHeaders headers, int id) {
		LOG.fine("Create Executionsheet.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "CreateExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key targetKey = worksheetKeyFactory.newKey(id);
			Entity target = datastore.get(targetKey);

			if (target == null) {
				return Response.status(Status.NOT_FOUND).entity("Target worksheet not found.").build();
			}

			Gson gson = new Gson();
			String worksheetMetadataJson = (String) target.getString("metadata");
			String worksheetFeaturesJson = (String) target.getString("features");

			WorksheetData.Metadata worksheetData = gson.fromJson(worksheetMetadataJson, WorksheetData.Metadata.class);
			Type featureListType = new TypeToken<List<WorksheetData.Feature>>() {
			}.getType();
			List<WorksheetData.Feature> worksheetFeatures = gson.fromJson(worksheetFeaturesJson, featureListType);

			List<ExecutionsheetData.PolygonOperation> polygonOperations = new ArrayList<>();

			for (WorksheetData.Feature feature : worksheetFeatures) {
				long polygonId = feature.properties.polygon_id;

				List<ExecutionsheetData.PolygonOperation.OperationExecution> executionList = new ArrayList<>();

				for (int i = 0; i < worksheetData.operations.size(); i++) {
					ExecutionsheetData.PolygonOperation.OperationExecution opExec = new ExecutionsheetData.PolygonOperation.OperationExecution(
							i, "unassigned");
					executionList.add(opExec);
				}

				ExecutionsheetData.PolygonOperation polygonOp = new ExecutionsheetData.PolygonOperation(polygonId,
						executionList);

				polygonOperations.add(polygonOp);
			}

			String operationsJson = gson.toJson(worksheetData.operations);
			String polygonOperationsJson = gson.toJson(polygonOperations);

			Entity executionsheetEntity = Entity.newBuilder(executionsheetKeyFactory.newKey(id))
					.set("starting_date", worksheetData.starting_date)
					.set("finishing_date", worksheetData.finishing_date)
					.set("last_activity_date", worksheetData.starting_date)
					.set("operations", StringValue.newBuilder(operationsJson).setExcludeFromIndexes(true).build())
					.set("polygons_operations",
							StringValue.newBuilder(polygonOperationsJson).setExcludeFromIndexes(true).build())
					.build();

			datastore.put(executionsheetEntity);

			return Response.ok().entity("Executionsheet created successfully. ID: " + id).build();
		} else {
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
		}
	}

	////pode estar mal por causa do  merge
	@POST
	@Path("/assign")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response assignExecutionsheet(@Context HttpHeaders headers, AssignedOpRequest request) {
		LOG.fine("Assign operation.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "AssignOpExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Key poKey = userKeyFactory.newKey(request.poId);
			Entity poUser = datastore.get(poKey);
			if (poUser == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("PO user not found.").build();
			}
			String poState = poUser.getString("state");
			String poRole = poUser.getString("role");
			if(!poRole.equalsIgnoreCase("PO")){
				return Response.status(Response.Status.FORBIDDEN)
						.entity("The user you're trying to assign to this operation is not a PO").build();
			}
			String partnerPRBO = requester.contains("partner") ? requester.getString("partner") : null;
			String partnerPO = poUser.contains("partner") ? poUser.getString("partner") : null;

			if (partnerPRBO == null || partnerPRBO.isBlank() || partnerPO == null || partnerPO.isBlank()) {
				return Response.status(Response.Status.FORBIDDEN)
						.entity("Requester or PO don't have a company associated").build();
			}
			if (!partnerPO.equalsIgnoreCase(partnerPRBO)) {
				return Response.status(Response.Status.FORBIDDEN)
						.entity("The PO you're trying to assign to this operation is not in the same company as you.")
						.build();
			}
			if(!poState.equalsIgnoreCase("ativada"))
				return Response.status(Response.Status.FORBIDDEN).entity("This user does not have their account activated, check your approval requests!").build();
			Key key = executionsheetKeyFactory.newKey(request.executionsheet_id);
			Entity entity = datastore.get(key);
			if (entity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
			}

			Gson gson = new Gson();
			String polygonsJson = entity.getString("polygons_operations");
			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
			}.getType();
			List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);

			boolean updated = false;
			String today = LocalDate.now().toString();
			for (ExecutionsheetData.PolygonOperation poly : polygons) {
				if (poly.polygon_id == request.polygon_id) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution op : poly.operations) {
						if (op.operation_id == request.operation_id) {
							if (!op.status.equalsIgnoreCase("completed")) {
								op.status = "assigned";
								String compositeId = request.executionsheet_id + "_" + request.polygon_id + "_"
										+ request.operation_id;
								Entity assignOpEntity = datastore.get(assignedOpKeyFactory.newKey(compositeId));
								if (assignOpEntity == null) {
									List<String> poIds = new LinkedList<>();
									poIds.add(request.poId);
									String poIdsJson = gson.toJson(poIds);
									assignOpEntity = Entity.newBuilder(assignedOpKeyFactory.newKey(compositeId))
											.set("executionsheet_id", request.executionsheet_id)
											.set("polygon_id", request.polygon_id)
											.set("operation_id", request.operation_id).set("prboId", requesterUsername)
											.set("poIds", StringValue.newBuilder(poIdsJson).setExcludeFromIndexes(true).build()).build();
									datastore.put(assignOpEntity);
									updated = true;
								} else {
									String listPoIdsJson = assignOpEntity.getString("poIds");
									List<String> listPoIds = new Gson().fromJson(listPoIdsJson,
											new TypeToken<List<String>>() {
											}.getType());
									if (listPoIds.contains(request.poId)) {
										return Response.status(Response.Status.CONFLICT).entity(
														"This PO is already assigned to this operation in this polygon")
												.build();
									}
									listPoIds.add(request.poId);
									String endListJson = gson.toJson(listPoIds);
									Entity newEntity = Entity.newBuilder(assignOpEntity).set("poIds", StringValue.newBuilder(endListJson).setExcludeFromIndexes(true).build()).build();
									datastore.put(newEntity);
									updated = true;
								}
							} else {
								return Response.status(Response.Status.CONFLICT).entity(
												"Operation is not in a state that can be  (current: " + op.status + ").")
										.build();
							}
						}
					}
				}
			}

			if (!updated) {
				return Response.status(Response.Status.BAD_REQUEST)
						.entity("No matching operation found or already started.").build();
			}

			String updatedPolygonsJson = gson.toJson(polygons);

			Entity updatedExec = Entity.newBuilder(entity).set("polygons_operations",
					StringValue.newBuilder(updatedPolygonsJson).setExcludeFromIndexes(true).build()).build();

			datastore.put(updatedExec);

			String operationsJson = entity.getString("operations");
			Type operationsListType = new TypeToken<List<ExecutionsheetData.Operation>>() {
			}.getType();
			List<ExecutionsheetData.Operation> operations = gson.fromJson(operationsJson, operationsListType);

			try {
				TopicName topicName = TopicName.of("adc-projeto-463122", "notifications");
				Publisher publisher = Publisher.newBuilder(topicName).build();
				NotificationData event = new NotificationData(request.poId,
						"You have been assigned an operation!", "You have been assigned to operation " + operations.get((int) request.operation_id).operation_code +
						" by " + requesterUsername + ". You can check where you have to do it in your assigned operations tab or with the person who assigned you the operation.");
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

			return Response.ok().entity("Operation assigned successfully.").build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/start")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response startExecutionsheet(@Context HttpHeaders headers, StartExecutionsheetData request) {
		LOG.fine("Start activity.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "StartActOp")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Key key = executionsheetKeyFactory.newKey(request.executionsheet_id);
			Entity entity = datastore.get(key);
			if (entity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
			}

			Gson gson = new Gson();
			String polygonsJson = entity.getString("polygons_operations");
			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
			}.getType();
			List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);

			String operationsJson = entity.getString("operations");
			Type operationsListType = new TypeToken<List<ExecutionsheetData.Operation>>() {
			}.getType();
			List<ExecutionsheetData.Operation> operations = gson.fromJson(operationsJson, operationsListType);
			boolean updated = false;
			String today = LocalDate.now().toString();
			int listSize = 0;
			for (ExecutionsheetData.PolygonOperation poly : polygons) {
				if (poly.polygon_id == request.polygon_id) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution op : poly.operations) {
						if (op.operation_id == request.operation_id) {
							String compositeId = request.executionsheet_id + "_" + request.polygon_id + "_"
									+ request.operation_id;
							Entity assignOpEntity = datastore.get(assignedOpKeyFactory.newKey(compositeId));
							if ("assigned".equals(op.status) || "ongoing".equals(op.status) || assignOpEntity != null) {
								String poUsers = assignOpEntity.getString("poIds");
								List<String> listPoIds = new Gson().fromJson(poUsers,
										new TypeToken<List<String>>() {
										}.getType());
								if (!listPoIds.contains(requesterUsername)) {
									return Response.status(Response.Status.CONFLICT).entity(
													"This PO is not assigned to this operation")
											.build();
								}
								op.status = "ongoing";
								if (op.starting_date == null || op.starting_date.isEmpty()) {
									op.starting_date = today;
								}
								if(operations.get((int)op.operation_id).starting_date == null ||operations.get((int)op.operation_id).starting_date.isEmpty())
									operations.get((int)op.operation_id).starting_date = today;
								if (op.activities == null)
									op.activities = new LinkedList<>();
								listSize = op.activities.size();
								(op.activities).add(
										new ExecutionsheetData.PolygonOperation.OperationExecution.Activity(listSize,
												requesterUsername, today, request.activityDesc));
								op.last_activity_date = today;
								updated = true;
							} else {
								return Response.status(Response.Status.CONFLICT).entity(
												"Operation is not in a state that can be started (current: " + op.status + ").")
										.build();
							}
						}
					}
				}
			}

			if (!updated) {
				return Response.status(Response.Status.BAD_REQUEST)
						.entity("No matching operation found or the operation still hasn't been assigned.").build();
			}
			String updatedPolygonsJson = gson.toJson(polygons);
			String updatedOperationsJson = gson.toJson(operations);

			Entity updatedExec = Entity.newBuilder(entity).set("polygons_operations",
							StringValue.newBuilder(updatedPolygonsJson).setExcludeFromIndexes(true).build())
					.set("operations", StringValue.newBuilder(updatedOperationsJson).setExcludeFromIndexes(true).build()).build();

			datastore.put(updatedExec);

			return Response.ok().entity("Activity started successfully. With ActivityId: "  + listSize).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/stop")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response stopExecutionsheet(@Context HttpHeaders headers, ViewRequest request) {
		LOG.fine("View detailed worksheet request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "StopActOp")) {
			if (request.status == null) {
				return Response.status(Response.Status.BAD_REQUEST).entity("No operation status passed.").build();
			} else if (!(request.status.equalsIgnoreCase("ongoing") || request.status.equalsIgnoreCase("completed")))
				return Response.status(Response.Status.BAD_REQUEST)
						.entity("Operation status invalid, try 'ongoing' or 'completed'").build();
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Key key = executionsheetKeyFactory.newKey(request.executionsheet_id);
			Entity entity = datastore.get(key);
			if (entity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
			}
			Gson gson = new Gson();
			String polygonsJson = entity.getString("polygons_operations");
			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
			}.getType();
			List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);
			String operationsJson = entity.getString("operations");
			Type operationsListType = new TypeToken<List<ExecutionsheetData.Operation>>() {
			}.getType();
			List<ExecutionsheetData.Operation> operations = gson.fromJson(operationsJson, operationsListType);
			boolean updated = false;
			String today = LocalDate.now().toString();
			String prboUser = null;
			for (ExecutionsheetData.PolygonOperation poly : polygons) {
				if (poly.polygon_id == request.polygon_id) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution op : poly.operations) {
						if (op.operation_id == request.operation_id) {
							for (ExecutionsheetData.PolygonOperation.OperationExecution.Activity act : op.activities) {
								if (act.activityId == request.activityId) {
									if ("ongoing".equalsIgnoreCase(op.status)) {
										Key assignedOpKey = assignedOpKeyFactory.newKey(request.executionsheet_id + "_"
												+ request.polygon_id + "_" + request.operation_id);
										Entity assignedOpEntity = datastore.get(assignedOpKey);
										if (assignedOpEntity == null) {
											return Response.status(Response.Status.BAD_REQUEST)
													.entity("No matching operation found").build();
										}
										if (!act.poUser.equalsIgnoreCase(requesterUsername)) {
											return Response.status(Response.Status.CONFLICT).entity(
															"This activity was not started by this PO")
													.build();
										}
										if(act.finishingDate != null){
											return Response.status(Response.Status.CONFLICT).entity(
															"This activity has already been stopped by this PO")
													.build();
										}
										if (request.status.equalsIgnoreCase("completed")) {
											Key key1 = worksheetKeyFactory.newKey(request.executionsheet_id);
											Entity worksheetEntity = datastore.get(key1);
											String worksheetJson = (String) worksheetEntity.getString("metadata");
											String featuresJson = worksheetEntity.getString("features");
											WorksheetData.Metadata worksheetData = new Gson().fromJson(worksheetJson, WorksheetData.Metadata.class);
											List<WorksheetData.Feature> features = new Gson().fromJson(featuresJson,
													new TypeToken<List<WorksheetData.Feature>>() {
													}.getType());
											String targetCrs = "EPSG:3763";
											double area = 0;
											for(WorksheetData.Feature f : features)
												if(f.properties.polygon_id == request.polygon_id)
													area = new AreaCalculator(targetCrs).computeAreaInHectares(f.geometry.coordinates);
											double totalArea = worksheetData.operations.get(request.operation_id).area_ha;
											area = Math.round(area *100)/100.0;
                                            operations.get(request.operation_id).area_perc += area;
											operations.get(request.operation_id).area_ha_executed += (Math.round((area / totalArea) * 100.0) /100.0) * 100.0;
											LOG.warning(area + " " + totalArea + "nao guardado");
											LOG.warning(operations.get(request.operation_id).area_perc + " " + operations.get(request.operation_id).area_ha_executed);
											try {
												TopicName topicName = TopicName.of("adc-projeto-463122", "notifications");
												Publisher publisher = Publisher.newBuilder(topicName).build();
												prboUser = assignedOpEntity.getString("prboId");
												NotificationData event = new NotificationData(prboUser,
														"Completed operation!", "Operation " + op.operation_id
														+ " has been completed inside polygon " + poly.polygon_id + ". This operation was related to Executionsheet " + request.executionsheet_id);
												String eventJson = gson.toJson(event);

												PubsubMessage message = PubsubMessage.newBuilder()
														.setData(ByteString.copyFromUtf8(eventJson)).build();

												ApiFuture<String> messageIdFuture = publisher.publish(message);
												String messageId = messageIdFuture.get();
												LOG.info("Published notification with ID: " + messageId);
												op.finishing_date = today;
												publisher.shutdown();
											} catch (Exception e) {
												return Response.status(Status.INTERNAL_SERVER_ERROR).entity("PubSub error detected").build();
											}
										}
										op.status = request.status;
										op.last_activity_date = today;
										act.finishingDate = today;
										updated = true;
									} else {
										return Response.status(Response.Status.CONFLICT)
												.entity("Operation is not in a state that can be stopped (current: "
														+ op.status + ").")
												.build();
									}
								}
							}
						}
					}
				}
			}

			if (!updated) {
				return Response.status(Response.Status.BAD_REQUEST)
						.entity("No matching operation found or already started.").build();
			}

			String updatedPolygonsJson = gson.toJson(polygons);
			String updatedOperationsJson = gson.toJson(operations);

			Entity updatedExec = Entity.newBuilder(entity).set("polygons_operations",
					StringValue.newBuilder(updatedPolygonsJson).setExcludeFromIndexes(true).build())
					.set("operations", StringValue.newBuilder(updatedOperationsJson).setExcludeFromIndexes(true).build()).build();

			datastore.put(updatedExec);
			if(new AreAllPolygonOperationsCompleted().areAllPolygonOperationsCompleted(updatedExec, request.operation_id)){
				try {
					TopicName topicName = TopicName.of("adc-projeto-463122", "notifications");
					Publisher publisher = Publisher.newBuilder(topicName).build();
					NotificationData event = new NotificationData(prboUser,
							"One operation has been fully completed in an executionsheet!", "Operation " + operations.get(request.operation_id).operation_code
							+ " has been completed inside Executionsheet " + request.executionsheet_id);
					String eventJson = gson.toJson(event);

					PubsubMessage message = PubsubMessage.newBuilder()
							.setData(ByteString.copyFromUtf8(eventJson)).build();

					ApiFuture<String> messageIdFuture = publisher.publish(message);
					String messageId = messageIdFuture.get();
					LOG.info("Published notification with ID: " + messageId);
					operations.get(request.operation_id).finishing_date = today;
					operations.get(request.operation_id).area_ha_executed = 100;
					String updatedOperationsJson2 = gson.toJson(operations);
					Entity updated2 = Entity.newBuilder(entity)
							.set("operations", StringValue.newBuilder(updatedOperationsJson2).setExcludeFromIndexes(true).build()).build();
					datastore.put(updated2);
					publisher.shutdown();
				} catch (Exception e) {
					return Response.status(Status.INTERNAL_SERVER_ERROR).entity("PubSub error detected").build();
				}
			}
			return Response.ok().entity("Activity stopped successfully.").build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/view")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response viewExecutionsheet(@Context HttpHeaders headers, ViewRequest request) {
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewOpInPolygonExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key execSheetKey = executionsheetKeyFactory.newKey(request.executionsheet_id);
			Entity execSheetEntity = datastore.get(execSheetKey);

			if (execSheetEntity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
			}

			// Read and parse polygons_operations JSON
			String polygonOpsJson = execSheetEntity.getString("polygons_operations");

			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
			}.getType();
			List<ExecutionsheetData.PolygonOperation> polygonOps = new Gson().fromJson(polygonOpsJson, polygonListType);

			for (ExecutionsheetData.PolygonOperation polygon : polygonOps) {
				if (polygon.polygon_id == request.polygon_id) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution op : polygon.operations) {
						if (op.operation_id == request.operation_id) {
							return Response.ok(new Gson().toJson(op)).build();
						}
					}
				}
			}

			return Response.status(Response.Status.NOT_FOUND).entity("Operation not found for this polygon.").build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	// In ExecutionsheetResource.java

	// In ExecutionsheetResource.java

	@POST
	@Path("/addInfo")
	@Consumes(MediaType.MULTIPART_FORM_DATA)
	@Produces(MediaType.APPLICATION_JSON)
	public Response addInfoExecutionsheet(
			@Context HttpHeaders headers,
			@FormDataParam("data") String trackDataJson,
			@FormDataParam("files") List<InputStream> uploadedInputStreams,
			@FormDataParam("files") List<FormDataContentDisposition> fileDetails) {

		LOG.fine("Add info to executionsheet request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (!Permissions.hasPermission(role, "AddInfoOp")) {
			return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
		}

		Key requesterKey = userKeyFactory.newKey(requesterUsername);
		Entity requester = datastore.get(requesterKey);
		if (requester == null) {
			return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
		}

		Gson gson = new GsonBuilder().disableHtmlEscaping().create();
		TrackData trackData = gson.fromJson(trackDataJson, TrackData.class);

		Key executionsheetKey = executionsheetKeyFactory.newKey(trackData.executionsheet_id);
		Entity executionsheetEntity = datastore.get(executionsheetKey);
		if (executionsheetEntity == null) {
			return Response.status(Response.Status.NOT_FOUND).entity("Executionsheet not found.").build();
		}

		String polygonsOperationsJson = executionsheetEntity.getString("polygons_operations");
		Type polygonOperationsType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
		List<ExecutionsheetData.PolygonOperation> polygonOperations = gson.fromJson(polygonsOperationsJson, polygonOperationsType);

		boolean updated = false;
		List<String> newPictureUrls = new ArrayList<>();

		for (ExecutionsheetData.PolygonOperation polygonOp : polygonOperations) {
			if (polygonOp.polygon_id == trackData.polygon_id) {
				for (ExecutionsheetData.PolygonOperation.OperationExecution opExec : polygonOp.operations) {
					if (opExec.operation_id == trackData.operation_id) {
						for (ExecutionsheetData.PolygonOperation.OperationExecution.Activity activity : opExec.activities) {
							if (trackData.activityId == activity.activityId) {
								if (activity.finishingDate == null || activity.finishingDate.isEmpty()) {
									return Response.status(Response.Status.BAD_REQUEST)
											.entity("Operation activity not finished yet. Cannot add info.").build();
								}

								if (trackData.track != null) {
									if (activity.tracks == null) {
										activity.tracks = new ArrayList<>();
									}
									activity.tracks.add(trackData.track);
								}

								if (uploadedInputStreams != null && !uploadedInputStreams.isEmpty()) {
									for (int i = 0; i < uploadedInputStreams.size(); i++) {
										InputStream uploadedInputStream = uploadedInputStreams.get(i);
										FormDataContentDisposition fileDetail = fileDetails.get(i);

										if (fileDetail != null && fileDetail.getFileName() != null && !fileDetail.getFileName().isEmpty()) {
											try {
												String fileName = "activity_pictures/" + requesterUsername + "_" + trackData.executionsheet_id + "_" +
														trackData.polygon_id + "_" + trackData.operation_id + "_" + trackData.activityId + "_" +
														System.currentTimeMillis() + "_" + fileDetail.getFileName();
												String contentType = fileDetail.getType();

												storage.create(
														BlobInfo.newBuilder(ACTIVITY_PICTURES_BUCKET_NAME, fileName)
																.setContentType(contentType)
																.build(),
														uploadedInputStream);

												// --- FINAL FIX: Manually construct the public URL ---
												String uploadedFileUrl = String.format("https://storage.googleapis.com/%s/%s", ACTIVITY_PICTURES_BUCKET_NAME, fileName);

												newPictureUrls.add(uploadedFileUrl);

												if (activity.pictures == null) {
													activity.pictures = new ArrayList<>();
												}
												activity.pictures.add(uploadedFileUrl);

												LOG.info("Picture for activity " + trackData.activityId + " uploaded to GCS: " + uploadedFileUrl);

											} catch (Exception e) {
												LOG.log(Level.SEVERE, "Error uploading activity picture to GCS: " + e.getMessage(), e);
												return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to upload an activity picture.").build();
											}
										}
									}
								}
								updated = true;
								break;
							}
						}
					}
					if (updated) break;
				}
			}
			if (updated) break;
		}

		if (!updated) {
			return Response.status(Response.Status.NOT_FOUND).entity("Polygon, operation, or activity not found.").build();
		}

		Transaction txn = datastore.newTransaction();
		try {
			String updatedPolygonOperationsJson = gson.toJson(polygonOperations);
			Entity updatedExecutionsheet = Entity.newBuilder(executionsheetEntity)
					.set("polygons_operations",
							StringValue.newBuilder(updatedPolygonOperationsJson).setExcludeFromIndexes(true).build())
					.build();
			txn.update(updatedExecutionsheet);
			txn.commit();

			Map<String, List<String>> responseData = new HashMap<>();
			responseData.put("pictureURLs", newPictureUrls);

			return Response.ok(gson.toJson(responseData)).build();

		} catch (Exception e) {
			txn.rollback();
			LOG.log(Level.SEVERE, "Error updating executionsheet in Datastore: " + e.getMessage(), e);
			return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity("Failed to update activity info.").build();
		}
	}




	@POST
	@Path("/viewGlobal")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response viewGlobalExecutionsheet(@Context HttpHeaders headers, ViewRequest request) {

		LOG.fine("View detailed worksheet request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewGlobalExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			try {
				Key execSheetKey = executionsheetKeyFactory.newKey(request.executionsheet_id);
				Entity execSheetEntity = datastore.get(execSheetKey);

				if (execSheetEntity == null) {
					return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
				}

				String polygonOpsJson = execSheetEntity.getString("polygons_operations");

				Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
				}.getType();
				List<ExecutionsheetData.PolygonOperation> polygonOps = new Gson().fromJson(polygonOpsJson,
						polygonListType);
				String operationsJson = execSheetEntity.getString("operations");
				List<ExecutionsheetData.Operation> operations = new Gson().fromJson(operationsJson, new TypeToken<List<ExecutionsheetData.Operation>>() {
				}.getType());
				ExecutionsheetData.Operation target = operations.get(request.operation_id);
				String status = null;
				if(target.area_ha_executed == 100)
					status = "Completed";
				else if (target.area_ha_executed > 0)
					status = "Ongoing";
				else status = "Not started or no completed operations in any polygon";

				Map<String, List<ExecutionsheetData.PolygonOperation.OperationExecution.Activity>> map = new HashMap<>();
				for (ExecutionsheetData.PolygonOperation polygon : polygonOps) {
						for (ExecutionsheetData.PolygonOperation.OperationExecution op : polygon.operations) {
							if (op.operation_id == request.operation_id) {
								map.put("" + polygon.polygon_id, op.activities);
							}
						}
					}
				Map<String, Object> assignedOp = new HashMap<>();
				assignedOp.put("operation_code", target.operation_code);
				assignedOp.put("status", status);
				assignedOp.put("Associated activities", map);

				return Response.ok(assignedOp).build();

			} catch (Exception e) {
				e.printStackTrace();
				return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
						.entity("Error processing request: " + e.getMessage()).build();
			}
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/edit")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response editExecutionsheet(@Context HttpHeaders headers, EditOperationData data) {
		LOG.fine("Edit operation request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "EditExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key execSheetKey = executionsheetKeyFactory.newKey(data.executionsheet_id);
			Entity execSheetEntity = datastore.get(execSheetKey);

			if (execSheetEntity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Execution sheet not found.").build();
			}

			String polygonOpsJson = execSheetEntity.getString("polygons_operations");
			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
			}.getType();
			List<ExecutionsheetData.PolygonOperation> polygonOps = new Gson().fromJson(polygonOpsJson, polygonListType);

			boolean updated = false;

			for (ExecutionsheetData.PolygonOperation polygon : polygonOps) {
				if (polygon.polygon_id == data.polygon_id) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution op : polygon.operations) {
						if (op.operation_id == data.operation_id) {
							if (data.starting_date != null) {
								op.starting_date = data.starting_date;
							}
							if (data.finishing_date != null) {
								op.finishing_date = data.finishing_date;
							}
							if (data.observations != null) {
								op.observations = data.observations;
							}
							updated = true;
							break;
						}
					}
				}
			}

			if (!updated) {
				return Response.status(Response.Status.NOT_FOUND).entity("Operation not found.").build();
			}

			String updatedJson = new Gson().toJson(polygonOps);
			Entity updatedEntity = Entity.newBuilder(execSheetEntity)
					.set("polygons_operations", StringValue.newBuilder(updatedJson).setExcludeFromIndexes(true).build())
					.build();

			datastore.put(updatedEntity);

			return Response.ok().entity("Operation updated successfully.").build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/export")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response exportExecutionsheet(@Context HttpHeaders headers, long worksheetId) {

		LOG.fine("View detailed worksheet request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ExportExecutionsheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Key executionsheetKey = executionsheetKeyFactory.newKey(worksheetId);
			Entity executionsheetEntity = datastore.get(executionsheetKey);

			if (executionsheetEntity == null) {
				return Response.status(Status.NOT_FOUND).entity("Executionsheet not found.").build();
			}

			Gson gson = new Gson();

			List<ExecutionsheetData.Operation> operations = new ArrayList<>();
			List<ExecutionsheetData.PolygonOperation> polygonOperations = new ArrayList<>();

			if (executionsheetEntity.contains("operations")) {
				String operationsJson = executionsheetEntity.getString("operations");
				operations = gson.fromJson(operationsJson, new TypeToken<List<ExecutionsheetData.Operation>>() {
				}.getType());
			}

			if (executionsheetEntity.contains("polygons_operations")) {
				String polygonsOperationsJson = executionsheetEntity.getString("polygons_operations");
				polygonOperations = gson.fromJson(polygonsOperationsJson,
						new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {
						}.getType());
			}

			Map<String, Object> orderedMap = new LinkedHashMap<>();
			orderedMap.put("id", worksheetId);
			orderedMap.put("starting_date", executionsheetEntity.getString("starting_date"));
			orderedMap.put("finishing_date", executionsheetEntity.getString("finishing_date"));
			orderedMap.put("last_activity_date", executionsheetEntity.getString("last_activity_date"));
			orderedMap.put("observations",
					executionsheetEntity.contains("observations") ? executionsheetEntity.getString("observations")
							: "");
			orderedMap.put("operations", operations);
			orderedMap.put("polygons_operations", polygonOperations);

			return Response.ok(gson.toJson(orderedMap)).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@GET
	@Path("/get/{executionsheet_id}")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getExecutionsheet(@Context HttpHeaders headers, @PathParam("executionsheet_id") long executionsheetId) {
		LOG.fine("Get executionsheet request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewDetWorksheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key executionsheetKey = executionsheetKeyFactory.newKey(executionsheetId);
			Entity executionsheetEntity = datastore.get(executionsheetKey);

			if (executionsheetEntity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Executionsheet not found.").build();
			}

			Gson gson = new Gson();

			// --- CRITICAL CHANGE HERE ---
			// Deserialize 'operations' from the stored JSON string into List<WorksheetData.Metadata.Operation>
			// because that's what was initially stored in the create method.
			List<WorksheetData.Metadata.Operation> worksheetOperations = new ArrayList<>();
			if (executionsheetEntity.contains("operations")) {
				String operationsJson = executionsheetEntity.getString("operations");
				worksheetOperations = gson.fromJson(operationsJson, new TypeToken<List<WorksheetData.Metadata.Operation>>() {}.getType());
			}
			// --- END CRITICAL CHANGE ---


			// Deserialize polygons_operations (this part was already correct)
			List<ExecutionsheetData.PolygonOperation> polygonOperations = new ArrayList<>();
			if (executionsheetEntity.contains("polygons_operations")) {
				String polygonsOperationsJson = executionsheetEntity.getString("polygons_operations");
				polygonOperations = gson.fromJson(polygonsOperationsJson, new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType());
			}

			// Build a map that directly corresponds to your frontend's DetailedExecutionSheet interface
			Map<String, Object> detailedExecSheetMap = new LinkedHashMap<>();
			detailedExecSheetMap.put("id", executionsheetId);
			// It's good practice to also store the worksheet_id in the entity for easier retrieval,
			// as you put it during creation: .set("worksheet_id", id)
			if (executionsheetEntity.contains("worksheet_id")) {
				detailedExecSheetMap.put("worksheet_id", executionsheetEntity.getLong("worksheet_id"));
			} else {
				detailedExecSheetMap.put("worksheet_id", executionsheetId); // Fallback to id if not found, assuming ID is the worksheet ID
			}


			detailedExecSheetMap.put("starting_date", executionsheetEntity.getString("starting_date"));
			detailedExecSheetMap.put("finishing_date", executionsheetEntity.getString("finishing_date"));
			detailedExecSheetMap.put("last_activity_date", executionsheetEntity.getString("last_activity_date"));
			detailedExecSheetMap.put("observations", executionsheetEntity.contains("observations") ? executionsheetEntity.getString("observations") : null);
			detailedExecSheetMap.put("operations", worksheetOperations); // Now correctly deserialized List<WorksheetData.Metadata.Operation>
			detailedExecSheetMap.put("polygons_operations", polygonOperations);

			return Response.ok(gson.toJson(detailedExecSheetMap)).build();
		} else return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	private String getOperationStatus(long executionsheetId, long polygonId, long operationId) {
		Key execSheetKey = executionsheetKeyFactory.newKey(executionsheetId);
		Entity execSheetEntity = datastore.get(execSheetKey);

		if (execSheetEntity == null) {
			return null; // Execution sheet not found
		}

		String polygonsJson = execSheetEntity.getString("polygons_operations");
		Gson gson = new Gson();
		Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
		List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);

		for (ExecutionsheetData.PolygonOperation polygon : polygons) {
			if (polygon.polygon_id == polygonId) {
				for (ExecutionsheetData.PolygonOperation.OperationExecution operation : polygon.operations) {
					if (operation.operation_id == operationId) {
						return operation.status; // Return the status of the operation
					}
				}
			}
		}

		return null; // Operation not found
	}

	@GET
	@Path("/getAssignedOp")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getAssignedOp(@Context HttpHeaders headers) {
		LOG.fine("Get assigned operation request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewAssignedOp")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}


			// Query all assigned operations
			Query<Entity> query = Query.newEntityQueryBuilder()
					.setKind("AssignedOp")
					.build();
			QueryResults<Entity> results = datastore.run(query);
			LOG.info("Querying for assigned operations for user: " + requesterUsername);
			List<Map<String, Object>> assignedOps = new ArrayList<>();
			Gson gson = new Gson();

			while (results.hasNext()) {
				Entity entity = results.next();
				String listPoIdsJson = entity.getString("poIds");
				List<String> listPoIds = gson.fromJson(listPoIdsJson, new TypeToken<List<String>>() {}.getType());
				LOG.info("Processing assigned operation for entity: " + entity.getKey().getName());

				if (listPoIds.contains(requesterUsername)) {
					long executionsheetId = entity.getLong("executionsheet_id");
					long polygonId = entity.getLong("polygon_id");
					long operationId = entity.getLong("operation_id");


					Key key = executionsheetKeyFactory.newKey(executionsheetId);
					Entity executionsheetEntity = datastore.get(key);
					String opsJson = executionsheetEntity.getString("operations");
					List<WorksheetData.Metadata.Operation> listOps = gson.fromJson(opsJson, new TypeToken<List<WorksheetData.Metadata.Operation>>() {}.getType());


					LOG.info("Found assigned operation for executionsheet ID: " + executionsheetId + ", polygon ID: " + polygonId);

					// Retrieve the worksheet to get the polygon's geometry
					Key worksheetKey = worksheetKeyFactory.newKey(executionsheetId);
					Entity worksheetEntity = datastore.get(worksheetKey);


					String featuresJson = worksheetEntity.getString("features");
					List<WorksheetData.Feature> features = gson.fromJson(featuresJson, new TypeToken<List<WorksheetData.Feature>>() {}.getType());

					WorksheetData.Feature.Geometry geometry = null;
					for (WorksheetData.Feature feature : features) {
						if (feature.properties.polygon_id == polygonId) {
							geometry = feature.geometry;
							break;
						}
					}
					String targetCrs = "EPSG:3763";
					if (geometry != null && !(Objects.equals(getOperationStatus(executionsheetId, polygonId, operationId), "completed"))){
						double area = new AreaCalculator(targetCrs).computeAreaInHectares(geometry.coordinates);
						area = Math.round(area *100)/100.0;
						Map<String, Object> assignedOp = new HashMap<>();
						assignedOp.put("executionsheet_id", executionsheetId);
						assignedOp.put("polygon_id", polygonId);
						assignedOp.put("operation_id", operationId);
						assignedOp.put("operation_details", listOps.get((int) entity.getLong("operation_id")).operation_description);
						assignedOp.put("prboId", entity.getString("prboId"));
						assignedOp.put("poIds", listPoIds);
						assignedOp.put("geometry", geometry);
						assignedOp.put("area", area);

						assignedOps.add(assignedOp);
					}
				}
			}

			LOG.info("Found " + assignedOps.size() + " assigned operations for user: " + requesterUsername);
			return Response.ok(assignedOps).build();
		} else {
			return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
		}
	}

	@GET
	@Path("/getActivityImages")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getActivityImages(@Context HttpHeaders headers, @QueryParam("executionsheet_id") long executionsheetId,
									  @QueryParam("polygon_id") long polygonId, @QueryParam("operation_id") long operationId,
									  @QueryParam("activity_id") long activityId) {
		LOG.fine("Get activity images request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewActivityImages")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key executionsheetKey = executionsheetKeyFactory.newKey(executionsheetId);
			Entity executionsheetEntity = datastore.get(executionsheetKey);
			if (executionsheetEntity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Executionsheet not found.").build();
			}

			String polygonsOperationsJson = executionsheetEntity.getString("polygons_operations");
			Type polygonOperationsType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
			List<ExecutionsheetData.PolygonOperation> polygonOperations = new Gson().fromJson(polygonsOperationsJson, polygonOperationsType);

			for (ExecutionsheetData.PolygonOperation polygonOp : polygonOperations) {
				if (polygonOp.polygon_id == polygonId) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution opExec : polygonOp.operations) {
						if (opExec.operation_id == operationId) {
							for (ExecutionsheetData.PolygonOperation.OperationExecution.Activity activity : opExec.activities) {
								if (activity.activityId == activityId) {
									if (activity.pictures != null && !activity.pictures.isEmpty()) {
										return Response.ok(new Gson().toJson(activity.pictures)).build();
									} else {
										return Response.status(Response.Status.NOT_FOUND).entity("No images found for this activity.").build();
									}
								}
							}
						}
					}
				}
			}

			return Response.status(Response.Status.NOT_FOUND).entity("Activity not found.").build();
		} else {
			return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
		}
	}


	@GET
	@Path("/getOperationImages")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getOperationImages(@Context HttpHeaders headers, @QueryParam("executionsheet_id") long executionsheetId,
									   @QueryParam("polygon_id") long polygonId, @QueryParam("operation_id") long operationId) {
		LOG.fine("Get operation images request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		// Permissions check: "ViewActivityImages" is appropriate here.
		// If a different permission is needed for viewing all images of an operation versus a single activity,
		// a new permission should be defined and checked.
		if (Permissions.hasPermission(role, "ViewActivityImages")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key executionsheetKey = executionsheetKeyFactory.newKey(executionsheetId);
			Entity executionsheetEntity = datastore.get(executionsheetKey);
			if (executionsheetEntity == null) {
				return Response.status(Response.Status.NOT_FOUND).entity("Executionsheet not found.").build();
			}

			String polygonsOperationsJson = executionsheetEntity.getString("polygons_operations");
			Type polygonOperationsType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
			List<ExecutionsheetData.PolygonOperation> polygonOperations = new Gson().fromJson(polygonsOperationsJson, polygonOperationsType);

			List<String> allImageUrls = new ArrayList<>(); // To collect all image URLs for the operation

			for (ExecutionsheetData.PolygonOperation polygonOp : polygonOperations) {
				if (polygonOp.polygon_id == polygonId) {
					for (ExecutionsheetData.PolygonOperation.OperationExecution opExec : polygonOp.operations) {
						if (opExec.operation_id == operationId) {
							// Found the target operation, now iterate through its activities to get all pictures
							if (opExec.activities != null) {
								for (ExecutionsheetData.PolygonOperation.OperationExecution.Activity activity : opExec.activities) {
									if (activity.pictures != null && !activity.pictures.isEmpty()) {
										allImageUrls.addAll(activity.pictures);
									}
								}
							}
							// Return the collected images as soon as the operation is found and processed
							if (!allImageUrls.isEmpty()) {
								return Response.ok(new Gson().toJson(allImageUrls)).build();
							} else {
								return Response.status(Response.Status.NOT_FOUND).entity("No images found for this operation.").build();
							}
						}
					}
				}
			}

			return Response.status(Response.Status.NOT_FOUND).entity("Operation not found.").build();
		} else {
			return Response.status(Response.Status.FORBIDDEN).entity("Permission denied.").build();
		}
	}

	@GET
	@Path("/projects/summary")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getDevelopmentProjectsSummary(@Context HttpHeaders headers) {
		LOG.fine("Get development projects summary request received.");
		Gson gson = new Gson();

		try {
			String authorizationHeader = headers.getHeaderString("Authorization");
			DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);
			String requesterRole = decodedToken.getClaim("role").asString();

			List<Map<String, Object>> projects = new ArrayList<>();

			Query<Entity> execSheetQuery = Query.newEntityQueryBuilder().setKind("Executionsheet").build();
			QueryResults<Entity> execSheetResults = datastore.run(execSheetQuery);

			while (execSheetResults.hasNext()) {
				Entity execSheet = execSheetResults.next();
				try {
					long execSheetId = execSheet.getKey().getId();

					Key worksheetKey = worksheetKeyFactory.newKey(execSheetId);
					Entity worksheet = datastore.get(worksheetKey);
					if (worksheet == null || !worksheet.contains("metadata")) {
						continue;
					}
					WorksheetData.Metadata metadata = gson.fromJson(worksheet.getString("metadata"), WorksheetData.Metadata.class);

					int progress = 0;
					String status = "on-track";

					if (execSheet.contains("polygons_operations")) {
						String polygonsJson = execSheet.getString("polygons_operations");
						Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
						List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);
						int totalOps = 0;
						int completedOps = 0;
						if (polygons != null) {
							for (ExecutionsheetData.PolygonOperation poly : polygons) {
								if (poly.operations != null) {
									totalOps += poly.operations.size();
									for (ExecutionsheetData.PolygonOperation.OperationExecution op : poly.operations) {
										if ("completed".equalsIgnoreCase(op.status)) {
											completedOps++;
										}
									}
								}
							}
						}
						progress = (totalOps > 0) ? (int) Math.round(((double) completedOps / totalOps) * 100) : 0;
					}

					if (execSheet.contains("finishing_date") && execSheet.getString("finishing_date") != null) {
						LocalDate finishingDate = LocalDate.parse(execSheet.getString("finishing_date"));
						if (progress < 100 && finishingDate.isBefore(LocalDate.now())) {
							status = "delayed";
						}
					}
					if (progress == 100) {
						status = "completed";
					}

					Set<String> prboSet = new HashSet<>();
					Set<String> poSet = new HashSet<>();
					Query<Entity> assignedOpQuery = Query.newEntityQueryBuilder()
							.setKind("AssignedOp")
							.setFilter(StructuredQuery.PropertyFilter.eq("executionsheet_id", execSheetId))
							.build();
					QueryResults<Entity> assignedOpResults = datastore.run(assignedOpQuery);
					while(assignedOpResults.hasNext()) {
						Entity assignedOp = assignedOpResults.next();
						if(assignedOp.contains("prboId")) prboSet.add(assignedOp.getString("prboId"));
						if(assignedOp.contains("poIds")) {
							String poIdsJson = assignedOp.getString("poIds");
							List<String> poIds = gson.fromJson(poIdsJson, new TypeToken<List<String>>() {}.getType());
							if(poIds != null) poSet.addAll(poIds);
						}
					}

					Map<String, Object> project = new LinkedHashMap<>();
					project.put("id", execSheetId);
					project.put("name", "Worksheet " + execSheetId + ": " + metadata.posa_description);
					project.put("namePortuguese", "Folha de Obra " + execSheetId + ": " + metadata.posa_description);
					project.put("description", metadata.posp_description);
					project.put("descriptionPortuguese", metadata.posp_description);
					project.put("startDate", execSheet.contains("starting_date") ? execSheet.getString("starting_date") : "N/A");
					project.put("expectedCompletion", execSheet.contains("finishing_date") ? execSheet.getString("finishing_date") : "N/A");
					project.put("location", metadata.aigp.isEmpty() ? "Multiple Locations" : metadata.aigp.get(0));
					project.put("locationPortuguese", metadata.aigp.isEmpty() ? "Várias Localizações" : metadata.aigp.get(0));
					project.put("progress", progress);
					project.put("status", status);
					project.put("category", "prevention");
					Map<String, Object> team = new HashMap<>();
					team.put("prbo", new ArrayList<>(prboSet));
					team.put("pos", new ArrayList<>(poSet));
					project.put("team", team);
					project.put("teamSize", prboSet.size() + poSet.size());
					List<Map<String, Object>> milestones = new ArrayList<>();
					milestones.add(Map.of("name", "Project Start", "namePortuguese", "Início do Projeto", "completed", true));
					milestones.add(Map.of("name", "Execution Phase", "namePortuguese", "Fase de Execução", "completed", progress > 0));
					milestones.add(Map.of("name", "Final Review", "namePortuguese", "Revisão Final", "completed", progress == 100));
					milestones.add(Map.of("name", "Project Completion", "namePortuguese", "Conclusão do Projeto", "completed", progress == 100));
					project.put("milestones", milestones);
					project.put("alerts", new ArrayList<>());
					project.put("budget", 0);
					project.put("spent", 0);
					project.put("phase", progress == 100 ? "completed" : "implementation");

					projects.add(project);

				} catch (Exception e) {
					LOG.log(Level.WARNING, "Skipping a malformed execution sheet.", e);
				}
			}
			return Response.ok(gson.toJson(projects)).build();

		} catch (Exception e) {
			LOG.log(Level.SEVERE, "CRITICAL Error in getDevelopmentProjectsSummary", e);
			return Response.status(Status.INTERNAL_SERVER_ERROR).entity("A critical server error occurred: " + e.getMessage()).build();
		}
	}

	@GET
	@Path("/projects/finished")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getFinishedProjectsSummary(@Context HttpHeaders headers) {
		LOG.fine("Get finished projects summary request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);
		String requesterRole = decodedToken.getClaim("role").asString();


		List<Map<String, Object>> finishedProjects = new ArrayList<>();
		Gson gson = new Gson();

		Query<Entity> execSheetQuery = Query.newEntityQueryBuilder().setKind("Executionsheet").build();
		QueryResults<Entity> execSheetResults = datastore.run(execSheetQuery);

		while (execSheetResults.hasNext()) {
			Entity execSheet = execSheetResults.next();
			long execSheetId = execSheet.getKey().getId();

			String polygonsJson = execSheet.getString("polygons_operations");
			Type polygonListType = new TypeToken<List<ExecutionsheetData.PolygonOperation>>() {}.getType();
			List<ExecutionsheetData.PolygonOperation> polygons = gson.fromJson(polygonsJson, polygonListType);

			if (polygons == null || polygons.isEmpty()) {
				continue;
			}

			boolean allOpsCompleted = true;
			double totalArea = 0;
			for (ExecutionsheetData.PolygonOperation poly : polygons) {
				if (poly.operations == null || poly.operations.isEmpty()) {
					allOpsCompleted = false;
					break;
				}
				for (ExecutionsheetData.PolygonOperation.OperationExecution op : poly.operations) {
					if (!"completed".equalsIgnoreCase(op.status)) {
						allOpsCompleted = false;
						break;
					}
				}
				if (!allOpsCompleted) {
					break;
				}
			}

			if (allOpsCompleted) {
				Key worksheetKey = worksheetKeyFactory.newKey(execSheetId);
				Entity worksheet = datastore.get(worksheetKey);
				if (worksheet == null) continue;

				WorksheetData.Metadata metadata = gson.fromJson(worksheet.getString("metadata"), WorksheetData.Metadata.class);
				for (WorksheetData.Metadata.Operation opMeta : metadata.operations) {
					totalArea += opMeta.area_ha;
				}

				Set<String> poSet = new HashSet<>();
				Query<Entity> assignedOpQuery = Query.newEntityQueryBuilder()
						.setKind("AssignedOp")
						.setFilter(StructuredQuery.PropertyFilter.eq("executionsheet_id", execSheetId))
						.build();
				QueryResults<Entity> assignedOpResults = datastore.run(assignedOpQuery);
				while(assignedOpResults.hasNext()) {
					Entity assignedOp = assignedOpResults.next();
					String poIdsJson = assignedOp.getString("poIds");
					List<String> poIds = gson.fromJson(poIdsJson, new TypeToken<List<String>>() {}.getType());
					if(poIds != null) poSet.addAll(poIds);
				}

				Map<String, Object> project = new LinkedHashMap<>();
				project.put("id", execSheetId);
				project.put("name", "Worksheet " + execSheetId + " Final Report");
				project.put("namePortuguese", "Relatório Final da Folha de Obra " + execSheetId);
				project.put("description", metadata.posp_description);
				project.put("descriptionPortuguese", metadata.posp_description);
				project.put("completedDate", execSheet.getString("finishing_date"));
				project.put("location", metadata.aigp.isEmpty() ? "Multiple Locations" : metadata.aigp.get(0));
				project.put("locationPortuguese", metadata.aigp.isEmpty() ? "Várias Localizações" : metadata.aigp.get(0));
				project.put("area", totalArea);
				project.put("teamSize", poSet.size());
				project.put("status", "completed");
				project.put("category", "prevention");

				project.put("treesPlanted", 0);
				project.put("firebreaksCreated", 0);
				project.put("monitoringStations", 0);
				project.put("budget", 0);

				List<String> outcomes = Arrays.asList(poSet.size() + " operators involved", totalArea + " hectares covered", "All operations successfully concluded.");
				project.put("outcomes", outcomes);
				project.put("outcomesPortuguese", Arrays.asList(poSet.size() + " operadores envolvidos", totalArea + " hectares cobertos", "Todas as operações concluídas com sucesso."));

				finishedProjects.add(project);
			}
		}
		return Response.ok(gson.toJson(finishedProjects)).build();
	}

	@GET
	@Path("/getPrboAssignedOp")
	@Produces(MediaType.APPLICATION_JSON)
	public Response getPrboAssignedOp(@Context HttpHeaders headers) {
		LOG.fine("Get PRBO assigned operation request received.");
		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (!role.equals("PRBO")) {
			return Response.status(Response.Status.FORBIDDEN).entity("Permission denied. Only for PRBO users.").build();
		}

		Key requesterKey = userKeyFactory.newKey(requesterUsername);
		Entity requester = datastore.get(requesterKey);
		if (requester == null) {
			return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
		}

		// Query for assigned operations where the prboId matches the requester
		Query<Entity> query = Query.newEntityQueryBuilder()
				.setKind("AssignedOp")
				.setFilter(StructuredQuery.PropertyFilter.eq("prboId", requesterUsername))
				.build();
		QueryResults<Entity> results = datastore.run(query);
		LOG.info("Querying for assigned operations for PRBO: " + requesterUsername);
		List<Map<String, Object>> assignedOps = new ArrayList<>();
		Gson gson = new Gson();

		while (results.hasNext()) {
			Entity entity = results.next();
			long executionsheetId = entity.getLong("executionsheet_id");
			long polygonId = entity.getLong("polygon_id");
			long operationId = entity.getLong("operation_id");

			Key key = executionsheetKeyFactory.newKey(executionsheetId);
			Entity executionsheetEntity = datastore.get(key);
			if (executionsheetEntity == null) continue; // Skip if execution sheet is missing

			String opsJson = executionsheetEntity.getString("operations");
			List<WorksheetData.Metadata.Operation> listOps = gson.fromJson(opsJson, new TypeToken<List<WorksheetData.Metadata.Operation>>() {}.getType());

			Key worksheetKey = worksheetKeyFactory.newKey(executionsheetId);
			Entity worksheetEntity = datastore.get(worksheetKey);
			if (worksheetEntity == null) continue; // Skip if worksheet is missing

			String featuresJson = worksheetEntity.getString("features");
			List<WorksheetData.Feature> features = gson.fromJson(featuresJson, new TypeToken<List<WorksheetData.Feature>>() {}.getType());

			WorksheetData.Feature.Geometry geometry = null;
			for (WorksheetData.Feature feature : features) {
				if (feature.properties.polygon_id == polygonId) {
					geometry = feature.geometry;
					break;
				}
			}

			if (geometry != null) {
				Map<String, Object> assignedOp = new HashMap<>();
				assignedOp.put("executionsheet_id", executionsheetId);
				assignedOp.put("polygon_id", polygonId);
				assignedOp.put("operation_id", operationId);
				assignedOp.put("operation_details", listOps.get((int) operationId).operation_description);
				assignedOp.put("prboId", entity.getString("prboId"));
				assignedOp.put("poIds", gson.fromJson(entity.getString("poIds"), new TypeToken<List<String>>() {}.getType()));
				assignedOp.put("geometry", geometry);

				assignedOps.add(assignedOp);
			}
		}

		LOG.info("Found " + assignedOps.size() + " assigned operations for PRBO: " + requesterUsername);
		return Response.ok(assignedOps).build();
	}

}