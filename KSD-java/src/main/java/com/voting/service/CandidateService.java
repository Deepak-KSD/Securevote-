package com.voting.service;

import com.voting.entity.Candidate;
import com.voting.repository.CandidateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class CandidateService {
    
    @Autowired
    private CandidateRepository candidateRepository;
    
    public List<Candidate> getAllCandidates() {
        return candidateRepository.findAll();
    }
    
    public Optional<Candidate> getCandidateById(Long id) {
        return candidateRepository.findById(id);
    }
    
    public Candidate addCandidate(String name, String party, String description) {
        Candidate candidate = new Candidate(name, party, description);
        return candidateRepository.save(candidate);
    }
    
    public void deleteCandidate(Long id) {
        candidateRepository.deleteById(id);
    }
    
    public void incrementVoteCount(Long candidateId) {
        Optional<Candidate> candidate = candidateRepository.findById(candidateId);
        if (candidate.isPresent()) {
            Candidate c = candidate.get();
            c.setVoteCount(c.getVoteCount() + 1);
            candidateRepository.save(c);
        }
    }
    
    @Transactional
    public void resetAllVoteCounts() {
        List<Candidate> candidates = candidateRepository.findAll();
        for (Candidate candidate : candidates) {
            candidate.setVoteCount(0);
            candidateRepository.save(candidate);
        }
    }
}
