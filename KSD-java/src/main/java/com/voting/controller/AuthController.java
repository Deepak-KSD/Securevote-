package com.voting.controller;

import com.voting.dto.LoginRequest;
import com.voting.dto.RegisterRequest;
import com.voting.entity.Voter;
import com.voting.service.VoterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private VoterService voterService;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            Voter voter = voterService.registerVoter(request.getVoterId(), request.getPassword());
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Registration successful");
            response.put("voterId", voter.getVoterId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpSession session) {
        Optional<Voter> voter = voterService.authenticateVoter(request.getVoterId(), request.getPassword());
        
        if (voter.isPresent()) {
            session.setAttribute("voterId", voter.get().getVoterId());
            session.setAttribute("role", voter.get().getRole());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("voterId", voter.get().getVoterId());
            response.put("role", voter.get().getRole());
            response.put("hasVoted", voter.get().isHasVoted());
            return ResponseEntity.ok(response);
        } else {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid credentials");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Logged out successfully");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/session")
    public ResponseEntity<?> checkSession(HttpSession session) {
        String voterId = (String) session.getAttribute("voterId");
        String role = (String) session.getAttribute("role");
        
        Map<String, Object> response = new HashMap<>();
        if (voterId != null) {
            Optional<Voter> voter = voterService.findByVoterId(voterId);
            response.put("authenticated", true);
            response.put("voterId", voterId);
            response.put("role", role);
            response.put("hasVoted", voter.isPresent() && voter.get().isHasVoted());
        } else {
            response.put("authenticated", false);
        }
        return ResponseEntity.ok(response);
    }
}
