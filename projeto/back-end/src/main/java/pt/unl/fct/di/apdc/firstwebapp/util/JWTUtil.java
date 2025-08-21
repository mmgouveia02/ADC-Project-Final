package pt.unl.fct.di.apdc.firstwebapp.util;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.google.cloud.datastore.Datastore;
import com.google.cloud.datastore.DatastoreOptions;
import com.google.cloud.datastore.Entity;
import com.google.cloud.datastore.Key;

import java.util.Date;
import java.util.Map;
import java.util.UUID;
import java.util.logging.Logger;

public class JWTUtil {
    private static final Logger LOG = Logger.getLogger(JWTUtil.class.getName());
    private static final Datastore datastore = DatastoreOptions.getDefaultInstance().getService();
    private static final String SECRET = "your-secret-key-256-bit";
    private static final Algorithm ALGORITHM = Algorithm.HMAC256(SECRET);

    public static String generateToken(String userId, String role) {
        long now = System.currentTimeMillis();
        Date issuedAt = new Date(now);
        Date expiresAt = new Date(now + 3600_000); // 1 hour
        Date notBefore = issuedAt;

        return JWT.create()
                // Custom header
                .withHeader(Map.of(
                        "typ", "ADC-JWT-Type",
                        "alg", "HS256",
                        "ref", "login-session"
                ))
                // Payload
                .withIssuer("NOVA-MINDS")
                .withJWTId(UUID.randomUUID().toString())
                .withSubject(userId)
                .withClaim("role", role)
                .withIssuedAt(issuedAt)
                .withExpiresAt(expiresAt)
                .withNotBefore(notBefore)
                .sign(ALGORITHM);
    }

    public static DecodedJWT validateToken(String token) {
        return JWT.require(ALGORITHM)
                .withIssuer("NOVA-MINDS")
                .build()
                .verify(token);
    }

    public static DecodedJWT authenticateToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Authorization header must be provided and start with Bearer.");
        }

        String token = authorizationHeader.substring("Bearer ".length());
        DecodedJWT decodedToken;

        try {
            decodedToken = JWTUtil.validateToken(token);
        } catch (JWTVerificationException e) {
            LOG.warning("Invalid JWT token: " + e.getMessage());
            throw new SecurityException("Invalid or expired token.");
        }

        String jwtId = decodedToken.getId();
        if (jwtId == null) {
            LOG.warning("JWT missing JTI claim.");
            throw new SecurityException("Invalid token: missing ID.");
        }

        Key blacklistedKey = datastore.newKeyFactory().setKind("BlacklistedToken").newKey(jwtId);
        Entity blacklistedToken = datastore.get(blacklistedKey);

        if (blacklistedToken != null) {
            LOG.warning("Attempt to use blacklisted token with JTI: " + jwtId);
            throw new SecurityException("Token has been invalidated (blacklisted).");
        }

        return decodedToken;
    }
}


