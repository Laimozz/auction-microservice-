package com.example.gateway.filter;

import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.gateway.util.JwtUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String USERNAME_HEADER = "X-User-Username";
    private static final String ROLE_HEADER = "X-User-Role";
    private static final String USER_ID_HEADER = "X-User-Id";

    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || authHeader.isBlank() || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        if (!jwtUtil.validateAccessToken(token)) {
            filterChain.doFilter(request, response);
            return;
        }

        String username = jwtUtil.extractUsername(token);
        String role = jwtUtil.extractRole(token);
        Long userId = jwtUtil.extractUserId(token);

        if (username == null || username.isBlank() || role == null || role.isBlank() || userId == null) {
            filterChain.doFilter(request, response);
            return;
        }

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            // Keep attributes for in-gateway use and debugging.
            request.setAttribute(USERNAME_HEADER, username);
            request.setAttribute(ROLE_HEADER, role);
            request.setAttribute(USER_ID_HEADER, userId);

            String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;

            UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(
                    username,
                    null,
                    List.of(new SimpleGrantedAuthority(authority))
                );
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);

            // Forward authenticated identity to downstream services as headers.
            Map<String, String> forwardedHeaders = new LinkedHashMap<>();
            forwardedHeaders.put(USERNAME_HEADER, username);
            forwardedHeaders.put(ROLE_HEADER, role);
            forwardedHeaders.put(USER_ID_HEADER, String.valueOf(userId));

            HttpServletRequest wrappedRequest = new HeaderOverrideRequestWrapper(request, forwardedHeaders);
            filterChain.doFilter(wrappedRequest, response);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private static class HeaderOverrideRequestWrapper extends HttpServletRequestWrapper {
        private final Map<String, String> overriddenHeaders;

        private HeaderOverrideRequestWrapper(HttpServletRequest request, Map<String, String> overriddenHeaders) {
            super(request);
            this.overriddenHeaders = new LinkedHashMap<>(overriddenHeaders);
        }

        @Override
        public String getHeader(String name) {
            if (overriddenHeaders.containsKey(name)) {
                return overriddenHeaders.get(name);
            }
            return super.getHeader(name);
        }

        @Override
        public Enumeration<String> getHeaders(String name) {
            if (overriddenHeaders.containsKey(name)) {
                return Collections.enumeration(List.of(overriddenHeaders.get(name)));
            }
            return super.getHeaders(name);
        }

        @Override
        public Enumeration<String> getHeaderNames() {
            List<String> names = Collections.list(super.getHeaderNames());
            for (String overriddenName : overriddenHeaders.keySet()) {
                if (!names.contains(overriddenName)) {
                    names.add(overriddenName);
                }
            }
            return Collections.enumeration(names);
        }
    }
}
