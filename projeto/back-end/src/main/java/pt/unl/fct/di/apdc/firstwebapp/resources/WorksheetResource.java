package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.*;
import com.google.common.reflect.TypeToken;
import com.google.gson.Gson;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;
import jakarta.ws.rs.core.HttpHeaders;
import pt.unl.fct.di.apdc.firstwebapp.util.*;

@Path("/worksheet")
public class WorksheetResource {

	private static final Logger LOG = Logger.getLogger(WorksheetResource.class.getName());

	private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
	private static final KeyFactory worksheetKeyFactory = datastore.newKeyFactory().setKind("Worksheet");
	private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");
	private static final List<String> roles = List.of("SYSADMIN", "SYSBO", "SMBO", "SGVBO", "SDVBO", "PRBO", "PO",
			"ADLU", "RU", "VU");

	@POST
	@Path("/import")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response importWorksheet(@Context HttpHeaders headers, WorksheetData data) {
		LOG.fine("Create worksheet request received.");

		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ImportWorksheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			CoordinateTransformer transformer = new CoordinateTransformer("EPSG:3763");

			for (WorksheetData.Feature feature : data.features) {
				if (feature.geometry != null && feature.geometry.coordinates != null) {
					for (List<List<Double>> ring : feature.geometry.coordinates) {
						for (List<Double> point : ring) {
							double[] latlng = transformer.transformToGmaps(point.get(0), point.get(1));
							point.set(0, latlng[1]); // longitude
							point.set(1, latlng[0]); // latitude
						}
					}
				}
			}

			try {
				if (data == null || !data.isValid()) {
					return Response.status(Response.Status.BAD_REQUEST).entity("Invalid worksheet data.").build();
				}

				Gson gson = new Gson();
				String featuresJson = gson.toJson(data.features);
				String metadataJson = gson.toJson(data.metadata);
				String crsJson = gson.toJson(data.crs);

				LOG.info("features length: " + featuresJson.length());

				Entity worksheetEntity = Entity.newBuilder(worksheetKeyFactory.newKey(data.metadata.id))
						.set("type", data.type)
						.set("features", StringValue.newBuilder(featuresJson).setExcludeFromIndexes(true).build())
						.set("metadata", StringValue.newBuilder(metadataJson).setExcludeFromIndexes(true).build())
						.set("crs", crsJson).build();

				datastore.put(worksheetEntity);

				return Response.ok().entity("Worksheet imported successfully. ID: " + data.metadata.id).build();
			} catch (Exception e) {
				LOG.severe("Error importing worksheet: " + e.getMessage());
				e.printStackTrace();
				return Response.serverError().entity("Internal error: " + e.getMessage()).build();
			}

		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();

	}

	@POST
	@Path("/delete")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response deleteWorksheet(@Context HttpHeaders headers, long worksheetID) {
		LOG.fine("Delete worksheet request received.");

		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "DeleteWorksheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key targetKey = worksheetKeyFactory.newKey(worksheetID);
			Entity target = datastore.get(targetKey);

			if (target == null) {
				return Response.status(Status.NOT_FOUND).entity("Target worksheet not found.").build();
			}

			datastore.delete(targetKey);

			return Response.ok().entity("Worksheet deleted successfully. ID: " + worksheetID).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	////*Metodo para apagar?
	@POST
	@Path("/adjudicate")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response adjudicateWorksheet(@Context HttpHeaders headers, DelegationData data) {
		LOG.fine("Adjudicate worksheet request received.");

		Entity tokenEntity = TokenVerifier.validateToken(headers.getHeaderString("Authorization"));

		String requesterRole = tokenEntity.getString("role");
		if (!requesterRole.equals("backoffice")) {
			return Response.status(Response.Status.FORBIDDEN).entity("Only backoffice users can adjudicate worksheets.")
					.build();
		}

		if (data.validAdjudicationData()) {
			return Response.status(Response.Status.BAD_REQUEST).entity("Invalid adjudication data.").build();
		}

		// Check if the worksheet exists
		Key worksheetKey = worksheetKeyFactory.newKey(data.reference);
		Entity worksheetEntity = datastore.get(worksheetKey);

		if (worksheetEntity == null) {
			return Response.status(Response.Status.NOT_FOUND).entity("Worksheet not found.").build();
		}

		String entityAccount = data.entityAccount;
		Key entityKey = datastore.newKeyFactory().setKind("User").newKey(entityAccount);
		Entity entityAccountEntity = datastore.get(entityKey);

		if (entityAccountEntity == null) {
			return Response.status(Response.Status.NOT_FOUND).entity("Entity account not found.").build();
		}

		if (!entityAccountEntity.getString("role").equals("partner")) {
			return Response.status(Response.Status.FORBIDDEN).entity("Only partner accounts can be adjudicated.")
					.build();
		}

		if (worksheetEntity.getString("adjudication").equals("Adjudicado")) {
			return Response.status(Response.Status.BAD_REQUEST).entity("Worksheet already adjudicated.").build();
		}

		// Update the adjudication status of the worksheet
		Entity updatedWorksheetEntity = Entity.newBuilder(worksheetEntity).set("adjudication", "Adjudicado")
				.set("adjudicationDate", data.delegationDate).set("startDate", data.startDate)
				.set("endDate", data.endDate).set("entityAccount", data.entityAccount).build();

		datastore.update(updatedWorksheetEntity);

		return Response.ok().entity("Worksheet adjudicated successfully.").build();

	}

	/**
	 * Quando tivermos a cena das roles feitas trocar as permissoes para os roles
	 * novos
	 */
	@POST
	@Path("/viewGenWorksheet")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response viewGenWorksheet(@Context HttpHeaders headers, long worksheetID) {

		LOG.fine("View general worksheet request received.");

		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "ViewGenWorksheet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}

			Key targetKey = worksheetKeyFactory.newKey(worksheetID);
			Entity target = datastore.get(targetKey);

			if (target == null) {
				return Response.status(Status.NOT_FOUND).entity("Target worksheet not found.").build();
			}
			String worksheetJson = (String) target.getString("metadata");

			WorksheetData.Metadata worksheetData = new Gson().fromJson(worksheetJson, WorksheetData.Metadata.class);

			Map<String, Object> partialMetadata = new LinkedHashMap<>();
			partialMetadata.put("id", worksheetData.id);
			partialMetadata.put("aigp", worksheetData.aigp);
			partialMetadata.put("starting_date", worksheetData.starting_date);
			partialMetadata.put("finishing_date", worksheetData.finishing_date);
			partialMetadata.put("issue_date", worksheetData.issue_date);
			partialMetadata.put("service_provider_id", worksheetData.service_provider_id);
			partialMetadata.put("issuing_user_id", worksheetData.issuing_user_id);
			partialMetadata.put("posa_code", worksheetData.posa_code);
			partialMetadata.put("posa_description", worksheetData.posa_description);
			partialMetadata.put("posp_code", worksheetData.posp_code);
			partialMetadata.put("posp_description", worksheetData.posp_description);

			return Response.ok().entity(new Gson().toJson(partialMetadata)).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();

	}

	@POST
	@Path("/viewDetWorksheet")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response viewDetWorksheet(@Context HttpHeaders headers, long worksheetID) {
		LOG.fine("View detailed worksheet request received.");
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

			Key targetKey = worksheetKeyFactory.newKey(worksheetID);
			Entity target = datastore.get(targetKey);

			if (target == null) {
				return Response.status(Status.NOT_FOUND).entity("Target worksheet not found.").build();
			}
			String worksheetJson = (String) target.getString("metadata");
			String featuresJson = target.getString("features");
			WorksheetData.Metadata worksheetData = new Gson().fromJson(worksheetJson, WorksheetData.Metadata.class);
			List<WorksheetData.Feature> features = new Gson().fromJson(featuresJson,
					new TypeToken<List<WorksheetData.Feature>>() {
					}.getType());

			Map<String, Object> partialMetadata = new LinkedHashMap<>();
			partialMetadata.put("id", worksheetData.id);
			partialMetadata.put("aigp", worksheetData.aigp);
			partialMetadata.put("starting_date", worksheetData.starting_date);
			partialMetadata.put("finishing_date", worksheetData.finishing_date);
			partialMetadata.put("issue_date", worksheetData.issue_date);
			partialMetadata.put("service_provider_id", worksheetData.service_provider_id);
			partialMetadata.put("issuing_user_id", worksheetData.issuing_user_id);
			partialMetadata.put("posa_code", worksheetData.posa_code);
			partialMetadata.put("posa_description", worksheetData.posa_description);
			partialMetadata.put("posp_code", worksheetData.posp_code);
			partialMetadata.put("posp_description", worksheetData.posp_description);
			partialMetadata.put("operations", worksheetData.operations);
			partialMetadata.put("features", features);

			return Response.ok().entity(new Gson().toJson(partialMetadata)).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/searchGen")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response searchGen(@Context HttpHeaders headers, Map<String, String> filters) {
		LOG.fine("Search worksheets request received.");

		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "searchGen")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Query<Entity> query = Query.newEntityQueryBuilder().setKind("Worksheet").build();

			QueryResults<Entity> results = datastore.run(query);

			List<Map<String, Object>> matchingWorksheets = new java.util.ArrayList<>();

			while (results.hasNext()) {
				Entity entity = results.next();

				// Parse metadata
				String metadataJson = entity.getString("metadata");
				WorksheetData.Metadata metadata = new Gson().fromJson(metadataJson, WorksheetData.Metadata.class);

				// Aplica os filtros fornecidos (ex: por service_provider_id, posp_code, etc.)
				boolean matches = true;
				for (Map.Entry<String, String> entry : filters.entrySet()) {
					String key = entry.getKey();
					String filterValue = entry.getValue();

					String metadataValue = String.valueOf(getMetadataValue(metadata, key));
					if (!metadataValue.equals(filterValue)) {
						matches = false;
						break;
					}
				}

				if (matches) {
					Map<String, Object> partialMetadata = new LinkedHashMap<>();
					partialMetadata.put("id", metadata.id);
					partialMetadata.put("aigp", metadata.aigp);
					partialMetadata.put("starting_date", metadata.starting_date);
					partialMetadata.put("finishing_date", metadata.finishing_date);
					partialMetadata.put("issue_date", metadata.issue_date);
					partialMetadata.put("service_provider_id", metadata.service_provider_id);
					partialMetadata.put("issuing_user_id", metadata.issuing_user_id);
					partialMetadata.put("posa_code", metadata.posa_code);
					partialMetadata.put("posa_description", metadata.posa_description);
					partialMetadata.put("posp_code", metadata.posp_code);
					partialMetadata.put("posp_description", metadata.posp_description);

					matchingWorksheets.add(partialMetadata);
				}
			}

			return Response.ok().entity(new Gson().toJson(matchingWorksheets)).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	@POST
	@Path("/searchDet")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response searchDet(@Context HttpHeaders headers, Map<String, String> filters) {
		LOG.fine("Search worksheets request received.");

		String authorizationHeader = headers.getHeaderString("Authorization");
		DecodedJWT decodedToken = JWTUtil.authenticateToken(authorizationHeader);

		String requesterUsername = decodedToken.getSubject();
		String role = decodedToken.getClaim("role").asString();

		if (Permissions.hasPermission(role, "searchDet")) {
			Key requesterKey = userKeyFactory.newKey(requesterUsername);
			Entity requester = datastore.get(requesterKey);
			if (requester == null) {
				return Response.status(Response.Status.FORBIDDEN).entity("Requester not found.").build();
			}
			Query<Entity> query = Query.newEntityQueryBuilder().setKind("Worksheet").build();

			QueryResults<Entity> results = datastore.run(query);

			List<Map<String, Object>> matchingWorksheets = new java.util.ArrayList<>();

			while (results.hasNext()) {
				Entity entity = results.next();

				// Parse metadata
				String metadataJson = entity.getString("metadata");
				WorksheetData.Metadata metadata = new Gson().fromJson(metadataJson, WorksheetData.Metadata.class);
				String featuresJson = entity.getString("features");
				List<WorksheetData.Feature> features = new Gson().fromJson(featuresJson,
						new TypeToken<List<WorksheetData.Feature>>() {
						}.getType());

				// Aplica os filtros fornecidos (ex: por service_provider_id, posp_code, etc.)
				boolean matches = true;
				for (Map.Entry<String, String> entry : filters.entrySet()) {
					String key = entry.getKey();
					String filterValue = entry.getValue();

					String metadataValue = String.valueOf(getMetadataValue(metadata, key));
					if (!metadataValue.equals(filterValue)) {
						matches = false;
						break;
					}
				}

				if (matches) {
					Map<String, Object> partialMetadata = new LinkedHashMap<>();
					partialMetadata.put("id", metadata.id);
					partialMetadata.put("aigp", metadata.aigp);
					partialMetadata.put("starting_date", metadata.starting_date);
					partialMetadata.put("finishing_date", metadata.finishing_date);
					partialMetadata.put("issue_date", metadata.issue_date);
					partialMetadata.put("service_provider_id", metadata.service_provider_id);
					partialMetadata.put("issuing_user_id", metadata.issuing_user_id);
					partialMetadata.put("posa_code", metadata.posa_code);
					partialMetadata.put("posa_description", metadata.posa_description);
					partialMetadata.put("posp_code", metadata.posp_code);
					partialMetadata.put("posp_description", metadata.posp_description);
					partialMetadata.put("operations", metadata.operations);
					partialMetadata.put("features", features);

					matchingWorksheets.add(partialMetadata);
				}
			}

			return Response.ok().entity(new Gson().toJson(matchingWorksheets)).build();
		} else
			return Response.status(Status.FORBIDDEN).entity("Permission denied.").build();
	}

	private Object getMetadataValue(WorksheetData.Metadata metadata, String key) {
		switch (key) {
		case "issue_date":
			return metadata.issue_date;
		case "starting_date":
			return metadata.starting_date;
		case "finishing_date":
			return metadata.finishing_date;
		case "service_provider_id":
			return metadata.service_provider_id;
		case "issuing_user_id":
			return metadata.issuing_user_id;
		case "posa_code":
			return metadata.posa_code;
		case "posa_description":
			return metadata.posa_description;
		case "posp_code":
			return metadata.posp_code;
		case "posp_description":
			return metadata.posp_description;
		default:
			return "";
		}
	}

	///Metodo para apagar?
	@POST
	@Path("/updateJob")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response updateJob(@Context HttpHeaders headers, JobUpdateData data) {
		LOG.fine("Update job request received.");

		Entity tokenEntity = TokenVerifier.validateToken(headers.getHeaderString("Authorization"));

		String requesterRole = tokenEntity.getString("role");
		if (!requesterRole.equals("partner")) {
			return Response.status(Response.Status.FORBIDDEN).entity("Only partners users can update jobs.").build();
		}

		String ref = data.reference;

		if (ref == null || ref.isBlank()) {
			return Response.status(Response.Status.BAD_REQUEST).entity("Invalid worksheet reference.").build();
		}

		JobAttributeVerifier attributeVerifier = new JobAttributeVerifier();
		for (Map.Entry<String, String> entry : data.updates.entrySet()) {
			String attr = entry.getKey();
			String value = entry.getValue();
			if (!attributeVerifier.validateAttributes(attr, value)) {
				return Response.status(Response.Status.BAD_REQUEST).entity("Invalid attribute: " + attr).build();
			}
		}

		// Check if the worksheet exists
		Key worksheetKey = worksheetKeyFactory.newKey(ref);
		Entity worksheetEntity = datastore.get(worksheetKey);

		if (worksheetEntity == null) {
			return Response.status(Response.Status.NOT_FOUND).entity("Worksheet not found.").build();
		}

		Entity.Builder updatedWorksheet = Entity.newBuilder(worksheetEntity);
		for (Map.Entry<String, String> entry : data.updates.entrySet()) {
			String attr = entry.getKey();
			String value = entry.getValue();

			updatedWorksheet.set(attr, value);
		}

		datastore.update(updatedWorksheet.build());
		LOG.info("Job " + ref + " updated by " + tokenEntity.getString("username"));
		return Response.ok("Job updated successfully.").build();
	}
}
