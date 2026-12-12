package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.AIResponseDTO;
import com.crm.crm_backend.model.Interaction;
import com.crm.crm_backend.model.Lead;
import com.crm.crm_backend.repository.InteractionRepository;
import com.crm.crm_backend.repository.LeadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIService {

    private final LeadRepository leadRepository;
    private final InteractionRepository interactionRepository;
    private final RestTemplate restTemplate;

    @Value("${groq.api.key}")
    private String apiKey;

    @Value("${groq.api.url}")
    private String apiUrl;

    @Value("${groq.api.model}")
    private String model;

    // ── Générer email de relance ─────────────────────────────────
    public AIResponseDTO generateEmail(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));

        List<Interaction> interactions =
                interactionRepository.findByLeadIdOrderByCreatedAtDesc(leadId);

        String historique = interactions.isEmpty()
                ? "Aucune interaction enregistrée."
                : interactions.stream()
                        .limit(5)
                        .map(i -> "- " + i.getType() + " : " + i.getContenu())
                        .collect(Collectors.joining("\n"));

        String prompt = String.format("""
                Tu es un assistant commercial expert. 
                Génère un email de relance professionnel en français pour le prospect suivant.
                
                Prospect : %s
                Entreprise : %s
                Secteur : %s
                Statut pipeline : %s
                Montant estimé : %s FCFA
                
                Historique des interactions :
                %s
                
                L'email doit être :
                - Professionnel et personnalisé
                - Court (3-4 paragraphes maximum)
                - Avec un objet en première ligne (préfixé par "Objet :")
                - En français
                - Orienté vers l'obtention d'un rendez-vous ou d'une réponse
                
                Génère uniquement l'email, sans commentaire supplémentaire.
                """,
                lead.getContact() != null ? lead.getContact().getName() + " " + (lead.getContact().getSurname() != null ? lead.getContact().getSurname() : "") : "Prospect",
                lead.getAccount() != null ? lead.getAccount().getName() : "Entreprise inconnue",
                lead.getAccount() != null && lead.getAccount().getSector() != null ? lead.getAccount().getSector() : "Non précisé",
                lead.getStatus(),
                lead.getAmount() != null ? lead.getAmount().toString() : "Non précisé",
                historique
        );

        String result = callGroq(prompt);
        return new AIResponseDTO("email", result, true);
    }

    // ── Résumé intelligent ───────────────────────────────────────
    public AIResponseDTO generateSummary(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));

        List<Interaction> interactions =
                interactionRepository.findByLeadIdOrderByCreatedAtDesc(leadId);

        String historique = interactions.isEmpty()
                ? "Aucune interaction enregistrée."
                : interactions.stream()
                        .map(i -> "- [" + i.getType() + "] " + i.getContenu()
                                + " (" + i.getCreatedAt().toLocalDate() + ")")
                        .collect(Collectors.joining("\n"));

        String prompt = String.format("""
                Tu es un assistant CRM expert.
                Génère un résumé intelligent et synthétique de ce prospect en français.
                
                Lead : %s
                Contact : %s
                Entreprise : %s
                Statut : %s
                Montant : %s FCFA
                
                Historique des interactions :
                %s
                
                Le résumé doit contenir :
                1. Profil du prospect (2-3 phrases)
                2. Points clés des échanges
                3. Prochaine action recommandée
                
                Sois concis et actionnable. Maximum 150 mots.
                """,
                lead.getTitle(),
                lead.getContact() != null ? lead.getContact().getName() : "—",
                lead.getAccount() != null ? lead.getAccount().getName() : "—",
                lead.getStatus(),
                lead.getAmount() != null ? lead.getAmount().toString() : "Non précisé",
                historique
        );

        String result = callGroq(prompt);
        return new AIResponseDTO("summary", result, true);
    }

    // ── Suggestion de priorité ───────────────────────────────────
    public AIResponseDTO suggestPriority(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));

        List<Interaction> interactions =
                interactionRepository.findByLeadIdOrderByCreatedAtDesc(leadId);

        long daysSinceCreation = java.time.temporal.ChronoUnit.DAYS.between(
                lead.getCreatedAt().toLocalDate(),
                java.time.LocalDate.now()
        );

        String prompt = String.format("""
                Tu es un assistant commercial expert en scoring de leads.
                Analyse ce lead et détermine sa priorité.
                
                Lead : %s
                Statut : %s
                Montant estimé : %s FCFA
                Nombre d'interactions : %d
                Jours depuis création : %d
                
                Réponds en JSON avec ce format exact :
                {
                  "niveau": "HAUTE" | "MOYENNE" | "FAIBLE",
                  "score": (nombre de 1 à 10),
                  "raison": "(explication courte en 1-2 phrases)",
                  "action": "(prochaine action recommandée)"
                }
                
                Réponds uniquement avec le JSON, sans texte supplémentaire.
                """,
                lead.getTitle(),
                lead.getStatus(),
                lead.getAmount() != null ? lead.getAmount().toString() : "0",
                interactions.size(),
                daysSinceCreation
        );

        String result = callGroq(prompt);
        return new AIResponseDTO("priority", result, true);
    }

    // ── Appel API Groq ───────────────────────────────────────────
    private String callGroq(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> body = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "user", "content", prompt)
                ),
                "max_tokens", 1024,
                "temperature", 0.7
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    apiUrl, request, Map.class
            );

            if (response.getBody() != null) {
                List<Map<String, Object>> choices =
                        (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message =
                            (Map<String, Object>) choices.get(0).get("message");
                    return (String) message.get("content");
                }
            }
            throw new RuntimeException("Réponse vide de l'API Groq");
        } catch (Exception e) {
            throw new RuntimeException("Erreur appel API Groq : " + e.getMessage());
        }
    }
}