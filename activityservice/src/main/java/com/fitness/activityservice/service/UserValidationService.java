package com.fitness.activityservice.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
@Slf4j
public class UserValidationService {

    private final RestClient restClient;

    public UserValidationService(@LoadBalanced RestClient.Builder builder) {
        this.restClient = builder.baseUrl("http://USER-SERVICE").build();
    }

    public boolean validateUser(String userId) {
        try {
            Boolean ok = restClient.get()
                    .uri("/api/users/{userId}/validate", userId)
                    .retrieve()
                    .body(Boolean.class);
            return Boolean.TRUE.equals(ok);
        } catch (RestClientException e) {
            log.error("Could not validate user {}: {}", userId, e.getMessage());
            return false;
        }
    }
}
