package com.voting.config;

import com.voting.entity.Candidate;
import com.voting.entity.Voter;
import com.voting.repository.CandidateRepository;
import com.voting.repository.VoterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.security.MessageDigest;
import java.util.Base64;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private VoterRepository voterRepository;
    
    @Autowired
    private CandidateRepository candidateRepository;
    
    @Override
    public void run(String... args) throws Exception {
        // Create admin user if not exists
        if (!voterRepository.existsByVoterId("admin")) {
            Voter admin = new Voter("admin", hashPassword("admin123"), "ADMIN");
            voterRepository.save(admin);
            System.out.println("Admin user created - ID: admin, Password: admin123");
        }
        
        // Create sample candidates if database is empty
        if (candidateRepository.count() == 0) {
            candidateRepository.save(new Candidate("Alice Johnson", "Democratic Party", 
                "Experienced leader focused on healthcare and education reform"));
            candidateRepository.save(new Candidate("Bob Smith", "Republican Party", 
                "Business-oriented candidate promoting economic growth"));
            candidateRepository.save(new Candidate("Carol Davis", "Independent", 
                "Progressive candidate championing environmental policies"));
            candidateRepository.save(new Candidate("David Wilson", "Green Party", 
                "Advocate for renewable energy and sustainable development"));
            System.out.println("Sample candidates created");
        }
    }
    
    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hashedBytes);
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
