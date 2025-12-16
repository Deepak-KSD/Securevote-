import java.util.*;

/**
 * Core voting system logic.
 */
public class SecureVotingSystem {
    private List<User> voters;
    private List<Candidate> candidates;
    private Scanner scanner;

    public SecureVotingSystem() {
        this.voters = FileManager.loadVoters();
        this.candidates = FileManager.loadCandidates();
        this.scanner = new Scanner(System.in);
        if (candidates.isEmpty()) {
            // Default candidates for demo
            candidates.add(new Candidate("Alice Johnson", "Party A"));
            candidates.add(new Candidate("Bob Smith", "Party B"));
            candidates.add(new Candidate("Carol Davis", "Party C"));
            FileManager.saveCandidates(candidates);
        }
        // Clear votes at startup - fresh start each run
        FileManager.clearVotes();
        // Reset all candidate vote counts to 0
        for (Candidate c : candidates) {
            c.setVotes(0);
        }
    }

    // Getter for voter by ID (used by Main for login checks)
    public User getVoterById(String id) {
        return voters.stream().filter(u -> u.getVoterId().equals(id)).findFirst().orElse(null);
    }

    // Registration Module
    public void registerVoter() {
        System.out.print("Enter unique Voter ID (e.g., email): ");
        String voterId = scanner.nextLine();
        if (FileManager.voterExists(voterId)) {
            System.out.println("Voter ID already exists!");
            return;
        }
        System.out.print("Enter password: ");
        String password = scanner.nextLine();
        User newUser  = new User(voterId, password);
        FileManager.saveVoter(newUser );
        voters.add(newUser );
        System.out.println("Registration successful! Voter ID: " + voterId);
    }

    // Authentication Module
    public boolean authenticateVoter(String id, String password) {
        for (User  user : voters) {
            if (user.getVoterId().equals(id) && user.authenticate(password)) {
                return true;
            }
        }
        return false;
    }

    public boolean authenticateAdmin(String id, String password) {
        return Admin.authenticate(id, password);
    }

    // Voting Module
    public void castVote(String voterId) {
        User voter = voters.stream().filter(u -> u.getVoterId().equals(voterId)).findFirst().orElse(null);
        if (voter == null || voter.hasVoted()) {
            System.out.println("Invalid voter or already voted!");
            return;
        }

        System.out.println("Candidates:");
        for (int i = 0; i < candidates.size(); i++) {
            System.out.println((i + 1) + ". " + candidates.get(i));
        }
        System.out.print("Choose candidate number: ");
        try {
            int choice = Integer.parseInt(scanner.nextLine()) - 1;
            if (choice >= 0 && choice < candidates.size()) {
                FileManager.recordVote(voterId, choice);
                candidates.get(choice).addVote();
                voter.setVoted(true);
                FileManager.updateVoterVoted(voterId, true);
                // No need to save candidates here - votes are tracked in votes.txt
                System.out.println("Vote cast successfully!");
            } else {
                System.out.println("Invalid choice!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Invalid input! Please enter a number.");
        }
    }

    // Admin Module
    public void adminMenu() {
        System.out.println("Admin Menu:");
        System.out.println("1. Add Candidate");
        System.out.println("2. Remove Candidate");
        System.out.println("3. View Voters");
        System.out.println("4. View Results");
        System.out.print("Choose: ");
        try {
            int choice = Integer.parseInt(scanner.nextLine());
            switch (choice) {
                case 1:
                    System.out.print("Candidate Name: ");
                    String name = scanner.nextLine();
                    System.out.print("Party: ");
                    String party = scanner.nextLine();
                    candidates.add(new Candidate(name, party));
                    FileManager.saveCandidates(candidates);
                    System.out.println("Candidate added!");
                    break;
                case 2:
                    System.out.print("Candidate index to remove (1-based): ");
                    int idx = Integer.parseInt(scanner.nextLine()) - 1;
                    if (idx >= 0 && idx < candidates.size()) {
                        candidates.remove(idx);
                        FileManager.saveCandidates(candidates);
                        System.out.println("Candidate removed!");
                    } else {
                        System.out.println("Invalid index!");
                    }
                    break;
                case 3:
                    System.out.println("Registered Voters:");
                    voters.forEach(u -> System.out.println(u.getVoterId() + " - Voted: " + u.hasVoted()));
                    break;
                case 4:
                    viewResults();
                    break;
                default:
                    System.out.println("Invalid option!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Invalid input! Please enter a number.");
        }
    }

    // Result Module
    public void viewResults() {
        // Recompute votes from immutable log for integrity
        List<String> votes = FileManager.loadVotes();
        Map<Integer, Integer> voteCount = new HashMap<>();
        for (String vote : votes) {
            String[] parts = vote.split("\\|");
            if (parts.length == 2) {
                try {
                    int candIdx = Integer.parseInt(parts[1]);
                    voteCount.put(candIdx, voteCount.getOrDefault(candIdx, 0) + 1);
                } catch (NumberFormatException e) {
                    // Skip invalid vote lines
                }
            }
        }
        System.out.println("Election Results:");
        for (int i = 0; i < candidates.size(); i++) {
            int totalVotes = voteCount.getOrDefault(i, 0);
            System.out.println(candidates.get(i).getName() + " (" + candidates.get(i).getParty() + "): " + totalVotes + " votes");
        }
        System.out.println("Total votes cast: " + votes.size());
    }

    // Display candidates for voters
    public void displayCandidates() {
        System.out.println("Current Candidates:");
        candidates.forEach(c -> System.out.println("- " + c));
    }

    public void close() {
        scanner.close();
    }
}
