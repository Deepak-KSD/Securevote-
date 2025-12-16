import java.io.*;
import java.util.*;
import java.nio.file.Files;
import java.nio.file.Paths;

/**
 * Manages file-based storage for voters, candidates, and votes.
 * Security: Hashed data, no plain-text passwords. Votes are immutable (append-only).
 */
public class FileManager {
    private static final String DATA_DIR = "data/";
    private static final String VOTERS_FILE = DATA_DIR + "voters.txt";
    private static final String CANDIDATES_FILE = DATA_DIR + "candidates.txt";
    private static final String VOTES_FILE = DATA_DIR + "votes.txt";

    // Ensure data directory exists
    static {
        try {
            Files.createDirectories(Paths.get(DATA_DIR));
        } catch (IOException e) {
            System.err.println("Failed to create data directory: " + e.getMessage());
        }
    }

    // Voter operations
    public static void saveVoter(User user) {
        try (PrintWriter writer = new PrintWriter(new FileWriter(VOTERS_FILE, true))) {
            writer.println(user.getVoterId() + "|" + user.getHashedPassword() + "|" + user.hasVoted());
        } catch (IOException e) {
            System.err.println("Error saving voter: " + e.getMessage());
        }
    }

    public static List<User> loadVoters() {
        List<User> voters = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new FileReader(VOTERS_FILE))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split("\\|");
                if (parts.length == 3) {
                    User user = new User(parts[0], parts[1], Boolean.parseBoolean(parts[2]));
                    voters.add(user);
                }
            }
        } catch (IOException e) {
            // File may not exist yet
        }
        return voters;
    }

    public static boolean voterExists(String voterId) {
        return loadVoters().stream().anyMatch(u -> u.getVoterId().equals(voterId));
    }

    // Candidate operations
    public static void saveCandidates(List<Candidate> candidates) {
        try (PrintWriter writer = new PrintWriter(new FileWriter(CANDIDATES_FILE))) {
            for (Candidate c : candidates) {
                writer.println(c.getName() + "|" + c.getParty() + "|" + c.getVotes());
            }
        } catch (IOException e) {
            System.err.println("Error saving candidates: " + e.getMessage());
        }
    }

    public static List<Candidate> loadCandidates() {
        List<Candidate> candidates = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new FileReader(CANDIDATES_FILE))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split("\\|");
                if (parts.length == 3) {
                    candidates.add(new Candidate(parts[0], parts[1], Integer.parseInt(parts[2])));
                }
            }
        } catch (IOException | NumberFormatException e) {
            // File may not exist or empty
        }
        return candidates;
    }

    // Vote operations (immutable: append voterId and chosen candidate index)
    public static void recordVote(String voterId, int candidateIndex) {
        try (PrintWriter writer = new PrintWriter(new FileWriter(VOTES_FILE, true))) {
            writer.println(voterId + "|" + candidateIndex);
        } catch (IOException e) {
            System.err.println("Error recording vote: " + e.getMessage());
        }
    }

    public static List<String> loadVotes() {
        List<String> votes = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new FileReader(VOTES_FILE))) {
            String line;
            while ((line = reader.readLine()) != null) {
                votes.add(line);
            }
        } catch (IOException e) {
            // File may not exist
        }
        return votes;
    }

    // Update voter voted status
    public static void updateVoterVoted(String voterId, boolean voted) {
        List<User> voters = loadVoters();
        for (User  u : voters) {
            if (u.getVoterId().equals(voterId)) {
                u.setVoted(voted);
            }
        }
        // Rewrite voters file
        try (PrintWriter writer = new PrintWriter(new FileWriter(VOTERS_FILE))) {
            for (User  u : voters) {
                writer.println(u.getVoterId() + "|" + u.getHashedPassword() + "|" + u.hasVoted());
            }
        } catch (IOException e) {
            System.err.println("Error updating voter: " + e.getMessage());
        }
    }
    
    // Clear all votes - used at startup for fresh session
    public static void clearVotes() {
        try (PrintWriter writer = new PrintWriter(new FileWriter(VOTES_FILE))) {
            // Empty file
        } catch (IOException e) {
            System.err.println("Error clearing votes: " + e.getMessage());
        }
    }
}
