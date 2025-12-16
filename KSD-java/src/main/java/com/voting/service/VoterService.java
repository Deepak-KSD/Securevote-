package com.voting.service;

import com.voting.entity.Voter;
import com.voting.repository.VoterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
public class VoterService {
    
    @Autowired
    private VoterRepository voterRepository;
    
    public Voter registerVoter(String voterId, String password) {
        if (voterRepository.existsByVoterId(voterId)) {
            throw new RuntimeException("Voter ID already exists");
        }
        String hashedPassword = hashPassword(password);
        Voter voter = new Voter(voterId, hashedPassword, "VOTER");
        return voterRepository.save(voter);
    }
    
    public Optional<Voter> authenticateVoter(String voterId, String password) {
        Optional<Voter> voter = voterRepository.findByVoterId(voterId);
        if (voter.isPresent() && verifyPassword(password, voter.get().getHashedPassword())) {
            return voter;
        }
        return Optional.empty();
    }
    
    public Optional<Voter> findByVoterId(String voterId) {
        return voterRepository.findByVoterId(voterId);
    }
    
    public List<Voter> getAllVoters() {
        return voterRepository.findAll();
    }
    
    public void markAsVoted(String voterId) {
        Optional<Voter> voter = voterRepository.findByVoterId(voterId);
        if (voter.isPresent()) {
            Voter v = voter.get();
            v.setHasVoted(true);
            v.setVotedAt(java.time.LocalDateTime.now());
            voterRepository.save(v);
        }
    }
    
    public void deleteVoter(String voterId) {
        Optional<Voter> voter = voterRepository.findByVoterId(voterId);
        if (voter.isPresent()) {
            Voter v = voter.get();
            if ("ADMIN".equals(v.getRole())) {
                throw new RuntimeException("Cannot delete admin users");
            }
            voterRepository.delete(v);
        } else {
            throw new RuntimeException("Voter not found");
        }
    }
    
    @Transactional
    public void resetAllVoters() {
        List<Voter> voters = voterRepository.findAll();
        for (Voter voter : voters) {
            voter.setHasVoted(false);
            voter.setVotedAt(null);
            voterRepository.save(voter);
        }
    }
    
    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hashedBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
    
    private boolean verifyPassword(String password, String hashedPassword) {
        return hashPassword(password).equals(hashedPassword);
    }
}
