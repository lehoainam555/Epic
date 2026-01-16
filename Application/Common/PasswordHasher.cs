namespace Application.Common;

/// <summary>
/// Password hashing utility using BCrypt
/// </summary>
public static class PasswordHasher
{
    private const int WorkFactor = 12;

    /// <summary>
    /// Hash a password using BCrypt
    /// </summary>
    public static string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, WorkFactor);
    }

    /// <summary>
    /// Verify a password against a hash
    /// </summary>
    public static bool VerifyPassword(string password, string hashedPassword)
    {
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hashedPassword);
        }
        catch
        {
            // If hash is invalid (e.g., plaintext from old system), do direct comparison
            // This allows migration from plaintext to hashed passwords
            return password == hashedPassword;
        }
    }

    /// <summary>
    /// Check if a password needs to be rehashed (e.g., plaintext or old hash)
    /// </summary>
    public static bool NeedsRehash(string hashedPassword)
    {
        try
        {
            // BCrypt hashes start with $2a$, $2b$, or $2y$
            return !hashedPassword.StartsWith("$2");
        }
        catch
        {
            return true;
        }
    }
}
