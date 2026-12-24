package com.fitness.gateway.user;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

/**
 * Runs on every request after login:
 * 1. reads the user's id ("sub") from the Keycloak token
 * 2. creates the user in the User Service the first time they log in
 * 3. adds an X-User-ID header so other services know who is calling
 */
@Component
@RequiredArgsConstructor
public class KeycloakUserSyncFilter implements WebFilter {

    private final UserService userService;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        return ReactiveSecurityContextHolder.getContext()
                .map(ctx -> ctx.getAuthentication())
                .filter(auth -> auth instanceof JwtAuthenticationToken)
                .map(auth -> ((JwtAuthenticationToken) auth).getToken())
                .flatMap(jwt -> syncUser(jwt).thenReturn(jwt))
                .map(jwt -> exchange.mutate()
                        .request(r -> r.header("X-User-ID", jwt.getSubject()))
                        .build())
                .defaultIfEmpty(exchange)
                .flatMap(chain::filter);
    }

    private Mono<Void> syncUser(Jwt jwt) {
        String keycloakId = jwt.getSubject();
        return userService.validateUser(keycloakId).flatMap(exists -> {
            if (exists) {
                return Mono.empty();
            }
            RegisterRequest req = new RegisterRequest();
            req.setKeycloakId(keycloakId);
            req.setEmail(jwt.getClaimAsString("email"));
            req.setFirstName(jwt.getClaimAsString("given_name"));
            req.setLastName(jwt.getClaimAsString("family_name"));
            req.setPassword("keycloak-managed"); // Keycloak handles the real password
            return userService.registerUser(req);
        });
    }
}
