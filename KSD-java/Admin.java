import java.security.MessageDigest;
import java.util.Base64;

/**
 * Represents the admin with elevated privileges.
 * Hardcoded for simplicity; in production, load from secure config.
 */
public class Admin {
    private static final String ADMIN_ID = "admin";
    private static final String ADMIN_PASSWORD_HASH = hashPassword("admin123");  // Change this password!

    private static String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hashedBytes);
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }

    public static boolean authenticate(String id, String password) {
        if (!ADMIN_ID.equals(id)) return false;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            String hashed = Base64.getEncoder().encodeToString(hashedBytes);
            return ADMIN_PASSWORD_HASH.equals(hashed);
        } catch (Exception e) {
            return false;
        }
    }

    public static String getAdminId() { return ADMIN_ID; }
}
