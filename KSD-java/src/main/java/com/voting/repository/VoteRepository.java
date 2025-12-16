package com.voting.repository;

import com.voting.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    boolean existsByVoterId(String voterId);
    
    Optional<Vote> findByVerificationCode(String verificationCode);
    
    @Query("SELECT v.candidateId, COUNT(v) FROM Vote v GROUP BY v.candidateId")
    List<Object[]> countVotesByCandidate();
}
