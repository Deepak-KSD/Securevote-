package com.voting.dto;

public class VoteRequest {
    private Long candidateId;
    
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
}
