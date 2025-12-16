package com.voting.controller;

import com.voting.dto.CandidateRequest;
import com.voting.entity.Candidate;
import com.voting.entity.Voter;
import com.voting.service.CandidateService;
import com.voting.service.VoterService;
import com.voting.service.VotingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private CandidateService candidateService;
    
    @Autowired
    private VoterService voterService;
    
    @Autowired
    private VotingService votingService;
    
    private boolean isAdmin(HttpSession session) {
        String role = (String) session.getAttribute("role");
        return "ADMIN".equals(role);
    }
    
    @GetMapping("/voters")
    public ResponseEntity<?> getAllVoters(HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }
        List<Voter> voters = voterService.getAllVoters();
        return ResponseEntity.ok(voters);
    }
    
    @PostMapping("/candidates")
    public ResponseEntity<?> addCandidate(@RequestBody CandidateRequest request, HttpSession session) {
        if (!isAdmin(session)) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Access denied. Admin login required.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponse);
        }
        
        // Validation
        if (request.getName() == null || request.getName().trim().length() < 3) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Candidate name must be at least 3 characters");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        if (request.getParty() == null || request.getParty().trim().length() < 2) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Party name must be at least 2 characters");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        if (request.getDescription() == null || request.getDescription().trim().length() < 10) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Description must be at least 10 characters");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        try {
            Candidate candidate = candidateService.addCandidate(
                request.getName().trim(), 
                request.getParty().trim(), 
                request.getDescription().trim()
            );
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Candidate added successfully");
            response.put("candidate", candidate);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @DeleteMapping("/candidates/{id}")
    public ResponseEntity<?> deleteCandidate(@PathVariable Long id, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }
        
        try {
            candidateService.deleteCandidate(id);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Candidate deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PostMapping("/voters")
    public ResponseEntity<?> registerVoter(@RequestBody Map<String, String> request, HttpSession session) {
        if (!isAdmin(session)) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Access denied. Admin login required.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponse);
        }
        
        String voterId = request.get("voterId");
        String password = request.get("password");
        
        // Validation
        if (voterId == null || voterId.trim().length() < 3) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Voter ID must be at least 3 characters");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        if (password == null || password.length() < 6) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Password must be at least 6 characters");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        try {
            Voter voter = voterService.registerVoter(voterId.trim(), password);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Voter registered successfully");
            response.put("voter", voter);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @DeleteMapping("/voters/{voterId}")
    public ResponseEntity<?> deleteVoter(@PathVariable String voterId, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }
        
        try {
            voterService.deleteVoter(voterId);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Voter deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PostMapping("/reset-system")
    @Transactional
    public ResponseEntity<?> resetSystem(HttpSession session) {
        if (!isAdmin(session)) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Access denied. Admin login required.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponse);
        }
        
        try {
            // Delete all vote records (this resets total votes to 0)
            votingService.resetAllVotes();
            
            // Reset all candidate vote counts to 0
            candidateService.resetAllVoteCounts();
            
            // Reset all voter voting status
            voterService.resetAllVoters();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Voting system reset successfully. All vote counts are now 0 and voters can vote again.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error resetting system: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
