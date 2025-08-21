package pt.unl.fct.di.apdc.firstwebapp.resources;

import java.util.logging.Logger;
import com.google.cloud.datastore.*;

import org.apache.commons.codec.binary.Base64;
import com.google.cloud.Timestamp;
import com.google.gson.Gson;

import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

import pt.unl.fct.di.apdc.firstwebapp.util.JWTUtil;
import pt.unl.fct.di.apdc.firstwebapp.util.LoginData;


import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;


@Path("/login")
@Produces(MediaType.APPLICATION_JSON + ";charset=utf-8")
public class LoginResource {

	private static final String JWT_SECRET = "chaveSuper-SecretaComBoaEntropia1234567890"; // MANTER isto seguro!
	private static final String JWT_ISSUER = "pt.unl.fct.di.novaminds"; // Exemplo de issuer

	private static final String MESSAGE_INVALID_CREDENTIALS = "Incorrect username or password.";
	private static final String MESSAGE_ACCOUNT_NOT_ACTIVE = "Your account is not active. Please contact an administrator.";
	private static final String MESSAGE_NEXT_PARAMETER_INVALID = "Request parameter 'next' must be greater or equal to 0.";

	private static final String LOG_MESSAGE_LOGIN_ATTEMP = "Login attempt by user: ";
	private static final String LOG_MESSAGE_LOGIN_SUCCESSFUL = "Login successful by user: ";
	private static final String LOG_MESSAGE_WRONG_PASSWORD = "Wrong password for: ";
	private static final String LOG_MESSAGE_UNKNOW_USER = "Failed login attempt for username: ";
	private static final String LOG_MESSAGE_INACTIVE_ACCOUNT = "Inactive account login attempt: ";


	private static final String USER_PWD = "password";
	private static final String USER_LOGIN_TIME = "user_login_time";
	private static final String USER_ROLE = "role";
	private static final String USER_STATE = "state"; // Added user state property

	private static final Logger LOG = Logger.getLogger(LoginResource.class.getName());
	private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
	private static final KeyFactory userKeyFactory = datastore.newKeyFactory().setKind("User");

	private final Gson g = new Gson();

	public LoginResource() {

	}

	@POST
	@Path("")
	@Consumes(MediaType.APPLICATION_JSON)
	@Produces(MediaType.APPLICATION_JSON)
	public Response doLogin(LoginData data) {
		LOG.fine(LOG_MESSAGE_LOGIN_ATTEMP + data.uName);

		Key userKey = userKeyFactory.newKey(data.uName);

		Entity user = datastore.get(userKey);
		if (user != null) {
			String hashedPWD = user.getString(USER_PWD);

			if (hashedPWD.equals(Base64.encodeBase64String(data.password.getBytes()))) {

				// --- NEW: Check if the user account is active ---
				String userState = user.getString(USER_STATE);
				if (!"ATIVADA".equals(userState)) {
					LOG.warning(LOG_MESSAGE_INACTIVE_ACCOUNT + data.uName);
					return Response.status(Status.FORBIDDEN)
							.entity(MESSAGE_ACCOUNT_NOT_ACTIVE)
							.build();
				}
				// --- END of new check ---

				user = Entity.newBuilder(user)
						.set("user_login_time", Timestamp.now())
						.build();
				datastore.update(user);
				LOG.info(LOG_MESSAGE_LOGIN_SUCCESSFUL + data.uName);

				String username = user.getKey().getName();
				String role = user.getString("role");

				String token = JWTUtil.generateToken(username, role);
				return Response.ok(new AuthResponse(token)).build();

			} else {
				LOG.warning(LOG_MESSAGE_WRONG_PASSWORD + data.uName);
				return Response.status(Status.FORBIDDEN)
						.entity(MESSAGE_INVALID_CREDENTIALS)
						.build();
			}
		} else {
			LOG.warning(LOG_MESSAGE_UNKNOW_USER + data.uName);
			return Response.status(Status.FORBIDDEN)
					.entity(MESSAGE_INVALID_CREDENTIALS)
					.build();
		}
	}

	public static class AuthResponse {
		public String token;
		public AuthResponse(String token) {
			this.token = token;
		}
	}

}
