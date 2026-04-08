package com.example.item_service.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class HeaderAuthenticationFilter extends OncePerRequestFilter {

    private static final String USERNAME_HEADER = "X-User-Username";
    private static final String ROLE_HEADER     = "X-User-Role";
    private static final String USER_ID_HEADER  = "X-User-Id";

    @Override
    protected void doFilterInternal(
        @NonNull HttpServletRequest request,
        @NonNull HttpServletResponse response,
        @NonNull FilterChain chain
    ) throws ServletException, IOException {

        String username = request.getHeader(USERNAME_HEADER);
        String role     = request.getHeader(ROLE_HEADER);
        String userId   = request.getHeader(USER_ID_HEADER);

        // Có đủ header từ gateway → tạo Authentication
        if (username != null && role != null && userId != null) {

            // Đảm bảo role có prefix ROLE_
            String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;

            UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(
                    userId,   // principal — dùng userId để các service đọc dễ
                    null,
                    List.of(new SimpleGrantedAuthority(authority))
                );
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        chain.doFilter(request, response);
    }
}
