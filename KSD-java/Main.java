import java.util.Scanner;

/**
 * Main entry point for the Secure Voting System.
 */
public class Main {
    private static SecureVotingSystem system;
    private static Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        system = new SecureVotingSystem();
        boolean running = true;

        while (running) {
            System.out.println("\n=== Secure Voting System ===");
            System.out.println("1. Register Voter");
            System.out.println("2. Voter Login & Vote");
            System.out.println("3. Admin Login");
            System.out.println("4. View Results (Public)");
            System.out.println("5. Exit");
            System.out.print("Choose option: ");
            try {
                int choice = Integer.parseInt(scanner.nextLine());
                switch (choice) {
                    case 1:
                        system.registerVoter();
                        break;
                    case 2:
                        voterLogin();
                        break;
                    case 3:
                        adminLogin();
                        break;
                    case 4:
                        system.viewResults();
                        break;
                    case 5:
                        running = false;
                        break;
                    default:
                        System.out.println("Invalid option!");
                }
            } catch (NumberFormatException e) {
                System.out.println("Invalid input! Please enter a number.");
            }
        }
        system.close();
        scanner.close();
        System.out.println("System shutdown.");
    }

    private static void voterLogin() {
        System.out.print("Voter ID: ");
        String id = scanner.nextLine();
        System.out.print("Password: ");
        String pass = scanner.nextLine();
        if (system.authenticateVoter(id, pass)) {
            User voter = system.getVoterById(id);
            if (voter != null && !voter.hasVoted()) {
                system.displayCandidates();
                system.castVote(id);
            } else {
                System.out.println("Already voted!");
            }
        } else {
            System.out.println("Invalid credentials!");
        }
    }

    private static void adminLogin() {
        System.out.print("Admin ID: ");
        String id = scanner.nextLine();
        System.out.print("Password: ");
        String pass = scanner.nextLine();
        if (system.authenticateAdmin(id, pass)) {
            system.adminMenu();
        } else {
            System.out.println("Invalid admin credentials!");
        }
    }
}