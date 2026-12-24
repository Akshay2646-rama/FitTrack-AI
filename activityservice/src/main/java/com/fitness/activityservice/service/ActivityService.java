package com.fitness.activityservice.service;

import com.fitness.activityservice.dto.ActivityRequest;
import com.fitness.activityservice.dto.ActivityResponse;
import com.fitness.activityservice.model.Activity;
import com.fitness.activityservice.repository.ActivityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityService {

    private final ActivityRepository repository;
    private final UserValidationService userValidationService;
    private final RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.exchange.name}")
    private String exchange;

    @Value("${rabbitmq.routing.key}")
    private String routingKey;

    public ActivityResponse trackActivity(ActivityRequest request) {
        // 1. Ask the User Service: does this user exist?
        if (!userValidationService.validateUser(request.getUserId())) {
            throw new RuntimeException("Invalid user: " + request.getUserId());
        }

        // 2. Save the activity in MongoDB
        Activity activity = Activity.builder()
                .userId(request.getUserId())
                .type(request.getType())
                .duration(request.getDuration())
                .caloriesBurned(request.getCaloriesBurned())
                .startTime(request.getStartTime())
                .additionalMetrics(request.getAdditionalMetrics())
                .build();
        Activity saved = repository.save(activity);

        // 3. Send it to RabbitMQ so the AI Service can make a recommendation
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, saved);
        } catch (Exception e) {
            log.error("Failed to send activity to RabbitMQ", e);
        }
        return toResponse(saved);
    }

    public List<ActivityResponse> getUserActivities(String userId) {
        return repository.findByUserId(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ActivityResponse getActivityById(String activityId) {
        return repository.findById(activityId)
                .map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Activity not found: " + activityId));
    }

    public ActivityResponse updateActivity(String activityId, ActivityRequest request, String userId) {
        // 1. Find the workout and check that it belongs to this user
        Activity activity = findOwned(activityId, userId);

        // 2. Copy the new values in and save
        activity.setType(request.getType());
        activity.setDuration(request.getDuration());
        activity.setCaloriesBurned(request.getCaloriesBurned());
        activity.setStartTime(request.getStartTime());
        activity.setAdditionalMetrics(request.getAdditionalMetrics());
        Activity saved = repository.save(activity);

        // 3. Send it to RabbitMQ again so the AI makes a fresh report
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, saved);
        } catch (Exception e) {
            log.error("Failed to send updated activity to RabbitMQ", e);
        }
        return toResponse(saved);
    }

    public void deleteActivity(String activityId, String userId) {
        repository.delete(findOwned(activityId, userId));
    }

    // 404 if the workout does not exist, 403 if it belongs to someone else
    private Activity findOwned(String activityId, String userId) {
        Activity activity = repository.findById(activityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Activity not found: " + activityId));
        if (userId != null && !userId.equals(activity.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This workout belongs to another user");
        }
        return activity;
    }

    private ActivityResponse toResponse(Activity a) {
        ActivityResponse r = new ActivityResponse();
        r.setId(a.getId());
        r.setUserId(a.getUserId());
        r.setType(a.getType());
        r.setDuration(a.getDuration());
        r.setCaloriesBurned(a.getCaloriesBurned());
        r.setStartTime(a.getStartTime());
        r.setAdditionalMetrics(a.getAdditionalMetrics());
        r.setCreatedAt(a.getCreatedAt());
        r.setUpdatedAt(a.getUpdatedAt());
        return r;
    }
}
