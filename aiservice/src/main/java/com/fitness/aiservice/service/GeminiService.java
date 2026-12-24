package com.fitness.aiservice.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Asks an AI for an answer.
 * 1. Tries Gemini first.
 * 2. If Gemini fails (busy 503, limit 429, slow...), tries Groq as a backup.
 */
@Service
@Slf4j
public class GeminiService {

    private final RestClient restClient;

    @Value("${gemini.api.url}")
    private String apiUrl;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String model;

    // Groq backup: key comes from the GROQ_API_KEY environment variable
    @Value("${GROQ_API_KEY:}")
    private String groqApiKey;

    @Value("${GROQ_MODEL:openai/gpt-oss-120b}")
    private String groqModel;

    public GeminiService() {
        // Time limits so a slow AI never makes us wait forever
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(Duration.ofSeconds(60));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public String getAnswer(String prompt) {
        try {
            String answer = askGemini(prompt);
            log.info("Answer from Gemini");
            return answer;
        } catch (Exception e) {
            log.warn("Gemini failed ({}), trying Groq", e.getMessage());
            if (groqApiKey == null || groqApiKey.isBlank()) {
                throw new RuntimeException("Gemini failed and GROQ_API_KEY is not set", e);
            }
            String answer = askGroq(prompt);
            log.info("Answer from Groq");
            return answer;
        }
    }

    // Gemini: answer is at candidates[0].content.parts[0].text
    @SuppressWarnings("unchecked")
    private String askGemini(String prompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        Map<String, Object> response = restClient.post()
                .uri(apiUrl + model + ":generateContent")
                .header("x-goog-api-key", apiKey)
                .header("Content-Type", "application/json")
                .body(body)
                .retrieve()
                .body(Map.class);

        var candidates = (List<Map<String, Object>>) response.get("candidates");
        var content = (Map<String, Object>) candidates.get(0).get("content");
        var parts = (List<Map<String, Object>>) content.get("parts");
        return (String) parts.get(0).get("text");
    }

    // Groq (OpenAI-style API): answer is at choices[0].message.content
    @SuppressWarnings("unchecked")
    private String askGroq(String prompt) {
        Map<String, Object> body = Map.of(
                "model", groqModel,
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "reasoning_effort", "low");

        Map<String, Object> response = restClient.post()
                .uri("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + groqApiKey)
                .header("Content-Type", "application/json")
                .body(body)
                .retrieve()
                .body(Map.class);

        var choices = (List<Map<String, Object>>) response.get("choices");
        var message = (Map<String, Object>) choices.get(0).get("message");
        return (String) message.get("content");
    }
}
