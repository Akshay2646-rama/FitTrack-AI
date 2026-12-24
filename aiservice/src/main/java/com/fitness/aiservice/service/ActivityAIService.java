package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.Recommendation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityAIService {

    private final GeminiService geminiService;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    public Recommendation generateRecommendation(Activity activity) {
        try {
            String answer = geminiService.getAnswer(createPrompt(activity));
            return parse(activity, answer);
        } catch (Exception e) {
            log.error("Gemini failed, using a default recommendation: {}", e.getMessage());
            return defaultRecommendation(activity);
        }
    }

    private Recommendation parse(Activity activity, String answer) {
        // Gemini sometimes wraps JSON in ```json ... ``` so we strip that
        String json = answer.replaceAll("```json", "").replaceAll("```", "").trim();
        JsonNode root = jsonMapper.readTree(json);
        return Recommendation.builder()
                .activityId(activity.getId())
                .userId(activity.getUserId())
                .activityType(activity.getType())
                .recommendation(root.path("analysis").asString(""))
                .improvements(toList(root.path("improvements")))
                .suggestions(toList(root.path("suggestions")))
                .safety(toList(root.path("safety")))
                .build();
    }

    private List<String> toList(JsonNode node) {
        List<String> list = new ArrayList<>();
        node.forEach(n -> list.add(n.asString()));
        return list;
    }

    private Recommendation defaultRecommendation(Activity activity) {
        return Recommendation.builder()
                .activityId(activity.getId())
                .userId(activity.getUserId())
                .activityType(activity.getType())
                .recommendation("Could not get an AI analysis right now. Keep up the good work!")
                .improvements(List.of("Keep a steady routine"))
                .suggestions(List.of("Try a different activity this week"))
                .safety(List.of("Warm up before and stretch after", "Drink enough water"))
                .build();
    }

    private String createPrompt(Activity a) {
        return """
                Analyze this fitness activity and reply ONLY with JSON in exactly this format:
                {
                  "analysis": "2-3 sentences about pace, heart rate and calories",
                  "improvements": ["improvement 1", "improvement 2"],
                  "suggestions": ["next workout idea 1", "next workout idea 2"],
                  "safety": ["safety tip 1", "safety tip 2"]
                }

                Activity type: %s
                Duration: %d minutes
                Calories burned: %d
                Extra metrics: %s
                """.formatted(a.getType(), a.getDuration(), a.getCaloriesBurned(), a.getAdditionalMetrics());
    }
}
