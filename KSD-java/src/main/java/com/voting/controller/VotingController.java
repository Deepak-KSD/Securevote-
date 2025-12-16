package com.voting.controller;

import com.voting.dto.VoteRequest;
import com.voting.entity.Candidate;
import com.voting.service.CandidateService;
import com.voting.service.VotingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/voting")
public class VotingController {
    
    @Autowired
    private CandidateService candidateService;
    
    @Autowired
    private VotingService votingService;
    
    @GetMapping("/candidates")
    public ResponseEntity<?> getCandidates() {
        List<Candidate> candidates = candidateService.getAllCandidates();
        return ResponseEntity.ok(candidates);
    }
    
    @PostMapping("/cast")
    public ResponseEntity<?> castVote(@RequestBody VoteRequest request, HttpSession session) {
        String voterId = (String) session.getAttribute("voterId");
        
        if (voterId == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Please login first");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        try {
            Map<String, String> receipt = votingService.castVote(voterId, request.getCandidateId());
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Vote cast successfully");
            response.put("receipt", receipt);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PostMapping("/verify")
    public ResponseEntity<?> verifyVote(@RequestBody Map<String, String> request) {
        String verificationCode = request.get("verificationCode");
        
        if (verificationCode == null || verificationCode.trim().isEmpty()) {
            Map<String, Object> response = new HashMap<>();
            response.put("verified", false);
            response.put("message", "Verification code is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        Map<String, Object> result = votingService.verifyVote(verificationCode);
        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/results")
    public ResponseEntity<?> getResults() {
        try {
            List<Candidate> candidates = candidateService.getAllCandidates();
            long totalVotes = votingService.getTotalVotes();
            
            Map<String, Object> response = new HashMap<>();
            response.put("candidates", candidates);
            response.put("totalVotes", totalVotes);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
