package com.example.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.example.gateway.filter.JwtAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .authorizeHttpRequests(auth -> auth
                // Public — không cần đăng nhập
                .requestMatchers(
                    "/api/auth/**",
                    "/error",
                    "/health"
                ).permitAll()
                // Item: chỉ xem công khai, còn lại phải đăng nhập
                .requestMatchers(HttpMethod.GET, "/api/items/{id}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/items/category/**").permitAll()
                // Auction: xem công khai
                .requestMatchers(HttpMethod.GET, "/api/auctions/**").permitAll()
                // Bid: xem lịch sử/ranking công khai, đặt giá phải đăng nhập
                .requestMatchers(HttpMethod.GET, "/api/bids/**").permitAll()
                // Tất cả còn lại (POST/PUT/DELETE) phải đăng nhập
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())
            .logout(logout -> logout.disable())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException("Gateway does not manage users");
        };
    }
}
