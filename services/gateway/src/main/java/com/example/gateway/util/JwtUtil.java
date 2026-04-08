package com.example.gateway.util;

import java.nio.charset.StandardCharsets;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {

    public static final String TOKEN_TYPE_CLAIM = "type";
    public static final String ROLE_CLAIM = "role";
    public static final String USER_ID_CLAIM = "userId";
    public static final String ACCESS_TOKEN_TYPE = "ACCESS";

    private final SecretKey secretKey;

    public JwtUtil(@Value("${jwt.secret}") String secret) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public boolean validateAccessToken(String token) {
        try {
            String tokenType = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get(TOKEN_TYPE_CLAIM, String.class);
            return ACCESS_TOKEN_TYPE.equals(tokenType);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload()
            .getSubject();
    }

    public String extractRole(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload()
            .get(ROLE_CLAIM, String.class);
    }

    public Long extractUserId(String token) {
        Object rawUserId = Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload()
            .get(USER_ID_CLAIM);

        if (rawUserId instanceof Number number) {
            return number.longValue();
        }

        if (rawUserId instanceof String userIdText && !userIdText.isBlank()) {
            try {
                return Long.valueOf(userIdText);
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }
}
