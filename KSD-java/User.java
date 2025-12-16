import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

/**
 * Represents a voter user with secure storage (hashed password).
 */
public class User {
    private String voterId;  // Unique ID (e.g., email or national ID)
    private String hashedPassword;  // SHA-256 hashed password
    private boolean hasVoted;  // Flag to prevent duplicate votes

    public User(String voterId, String password) {
        this.voterId = voterId;
        this.hashedPassword = hashPassword(password);
        this.hasVoted = false;
    }

    // Constructor for loading from file (hashed already)
    public User(String voterId, String hashedPassword, boolean hasVoted) {
        this.voterId = voterId;
        this.hashedPassword = hashedPassword;
        this.hasVoted = hasVoted;
    }

    // SHA-256 hashing for password security
    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hashedBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }

    public boolean authenticate(String password) {
        return hashPassword(password).equals(hashedPassword);
    }

    // Getters
    public String getVoterId() { return voterId; }
    public String getHashedPassword() { return hashedPassword; }
    public boolean hasVoted() { return hasVoted; }
    public void setVoted(boolean voted) { this.hasVoted = voted; }
}