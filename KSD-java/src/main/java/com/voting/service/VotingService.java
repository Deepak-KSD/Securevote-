package com.voting.service;

import com.voting.entity.Vote;
import com.voting.entity.Voter;
import com.voting.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class VotingService {
    
    @Autowired
    private VoteRepository voteRepository;
    
    @Autowired
    private VoterService voterService;
    
    @Autowired
    private CandidateService candidateService;
    
    @Transactional
    public Map<String, String> castVote(String voterId, Long candidateId) {
        // Check if voter has already voted
        if (voteRepository.existsByVoterId(voterId)) {
            throw new RuntimeException("Voter has already cast a vote");
        }
        
        // Verify candidate exists
        if (candidateService.getCandidateById(candidateId).isEmpty()) {
            throw new RuntimeException("Invalid candidate");
        }
        
        // Generate verification code and receipt hash
        String verificationCode = generateVerificationCode();
        String receiptData = voterId + "|" + candidateId + "|" + LocalDateTime.now() + "|" + verificationCode;
        String receiptHash = generateHash(receiptData);
        
        // Record the vote with receipt information
        Vote vote = new Vote(voterId, candidateId);
        vote.setReceiptHash(receiptHash);
        vote.setVerificationCode(verificationCode);
        voteRepository.save(vote);
        
        // Mark voter as voted
        voterService.markAsVoted(voterId);
        
        // Increment candidate vote count
        candidateService.incrementVoteCount(candidateId);
        
        // Return receipt information (without voter ID for anonymity)
        Map<String, String> receipt = new HashMap<>();
        receipt.put("verificationCode", verificationCode);
        receipt.put("receiptHash", receiptHash);
        receipt.put("timestamp", vote.getVotedAt().toString());
        
        return receipt;
    }
    
    private String generateVerificationCode() {
        SecureRandom random = new SecureRandom();
        StringBuilder code = new StringBuilder();
        String chars = "ABCDEFGHIJKLMNPQRSTUVWXYZ23456789"; // Excluded O, 0, 1, I for clarity
        
        for (int i = 0; i < 4; i++) {
            for (int j = 0; j < 4; j++) {
                code.append(chars.charAt(random.nextInt(chars.length())));
            }
            if (i < 3) code.append("-");
        }
        return code.toString();
    }
    
    private String generateHash(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error generating hash", e);
        }
    }
    
    public Map<String, Object> verifyVote(String verificationCode) {
        Optional<Vote> voteOpt = voteRepository.findByVerificationCode(verificationCode);
        Map<String, Object> response = new HashMap<>();
        
        if (voteOpt.isPresent()) {
            Vote vote = voteOpt.get();
            response.put("verified", true);
            response.put("timestamp", vote.getVotedAt().toString());
            response.put("receiptHash", vote.getReceiptHash());
            response.put("message", "Vote verified successfully. Your vote was counted.");
        } else {
            response.put("verified", false);
            response.put("message", "Verification code not found.");
        }
        
        return response;
    }
    
    public Map<Long, Long> getResults() {
        List<Object[]> results = voteRepository.countVotesByCandidate();
        Map<Long, Long> resultMap = new HashMap<>();
        for (Object[] result : results) {
            Long candidateId = (Long) result[0];
            Long voteCount = (Long) result[1];
            resultMap.put(candidateId, voteCount);
        }
        return resultMap;
    }
    
    public long getTotalVotes() {
        return voteRepository.count();
    }
    
    @Transactional
    public void resetAllVotes() {
        voteRepository.deleteAll();
    }
}
