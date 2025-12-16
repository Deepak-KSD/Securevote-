package com.voting.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "votes")
public class Vote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String voterId;
    
    @Column(nullable = false)
    private Long candidateId;
    
    @Column(nullable = false)
    private LocalDateTime votedAt;
    
    @Column(unique = true, nullable = false, length = 64)
    private String receiptHash;
    
    @Column(unique = true, nullable = false, length = 32)
    private String verificationCode;
    
    public Vote() {}
    
    public Vote(String voterId, Long candidateId) {
        this.voterId = voterId;
        this.candidateId = candidateId;
    }
    
    @PrePersist
    protected void onCreate() {
        votedAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getVoterId() { return voterId; }
    public void setVoterId(String voterId) { this.voterId = voterId; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public LocalDateTime getVotedAt() { return votedAt; }
    public void setVotedAt(LocalDateTime votedAt) { this.votedAt = votedAt; }
    public String getReceiptHash() { return receiptHash; }
    public void setReceiptHash(String receiptHash) { this.receiptHash = receiptHash; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
}
