package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityMessageListener {

    private final ActivityAIService aiService;
    private final RecommendationRepository repository;

    // Runs automatically every time the Activity Service sends a new activity
    @RabbitListener(queues = "${rabbitmq.queue.name}")
    public void processActivity(Activity activity) {
        log.info("Received activity {} for user {}", activity.getId(), activity.getUserId());
        // If the workout was edited, remove its old report first (one report per workout)
        repository.deleteByActivityId(activity.getId());
        repository.save(aiService.generateRecommendation(activity));
    }
}
