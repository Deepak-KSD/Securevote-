/**
 * Represents a candidate in the election.
 */
public class Candidate {
    private String name;
    private String party;
    private int votes;

    public Candidate(String name, String party) {
        this.name = name;
        this.party = party;
        this.votes = 0;
    }

    // Constructor for loading from file
    public Candidate(String name, String party, int votes) {
        this.name = name;
        this.party = party;
        this.votes = votes;
    }

    // Increment vote securely
    public void addVote() {
        votes++;
    }

    // Getters
    public String getName() { return name; }
    public String getParty() { return party; }
    public int getVotes() { return votes; }
    
    // Setter for vote count (used when loading from votes.txt)
    public void setVotes(int votes) {
        this.votes = votes;
    }

    @Override
    public String toString() {
        return name + " (" + party + ") - Votes: " + votes;
    }
}
