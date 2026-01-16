using Application.Interfaces;

namespace Application.Common;

/// <summary>
/// Helper class to migrate existing plaintext passwords to hashed passwords
/// Run this once after deploying the password hashing feature
/// </summary>
public class PasswordMigrationHelper
{
    private readonly IAccountService _accountService;

    public PasswordMigrationHelper(IAccountService accountService)
    {
        _accountService = accountService;
    }

    /// <summary>
    /// Migrate all plaintext passwords to BCrypt hashed passwords
    /// </summary>
    /// <returns>Number of accounts migrated</returns>
    public async Task<int> MigrateAllPasswords()
    {
        var accounts = await _accountService.GetAllAccounts();
        var migratedCount = 0;

        foreach (var account in accounts)
        {
            if (PasswordHasher.NeedsRehash(account.Password))
            {
                // Password is plaintext, hash it
                account.Password = PasswordHasher.HashPassword(account.Password);
                await _accountService.UpdateAccount(account);
                migratedCount++;
            }
        }

        return migratedCount;
    }
}
