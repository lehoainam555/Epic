using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Application.Services;

public class AuthenticationServices : IAuthenticationServices
{
	private readonly IAccountService _accountService;
	private readonly IRoleService _roleService;
	private readonly IConfiguration _configuration;
	private readonly ICacheService _cacheService;

	// Redis key prefix for refresh tokens
	private const string RefreshTokenPrefix = "refresh_token:";
	private const string AccountTokensPrefix = "account_tokens:";

	public AuthenticationServices(
		IAccountService accountService, 
		IRoleService roleService, 
		IConfiguration configuration,
		ICacheService cacheService)
	{
		_accountService = accountService;
		_roleService = roleService;
		_configuration = configuration;
		_cacheService = cacheService;
	}

	public async Task<bool> ValidateAccountCredential(string username, string password)
	{
		var account = await _accountService.GetAccountByUsername(username);
		if (account == null) return false;
		return PasswordHasher.VerifyPassword(password, account.Password);
	}

	public async Task<(bool RegisterStage, string ResultMessage)> RegisterAccount(Account account, string confirmPassword)
	{
		var existingAccountUserName = await _accountService.GetAccountByUsername(account.Username);
		var existingAccountEmail = await _accountService.GetAccountByEmail(account.Email);
		
		if (existingAccountUserName != null && existingAccountEmail != null)
			return (false, "Username and Email already exist");
		if (existingAccountEmail != null) return (false, "Email already exists");
		if (existingAccountUserName != null) return (false, "Username already exists");
		if (account.Password != confirmPassword) return (false, "Password and Confirm Password are not the same");

		account.CreatedOn = DateTime.UtcNow;
		account.RoleId = 3;
		account.IsActive = "Y";
		account.Password = PasswordHasher.HashPassword(account.Password);

		await _accountService.AddAccount(account);
		return (true, string.Empty);
	}

	public async Task<(bool LoginState, string AccessToken, string RefreshToken, string ResultMessage)> LoginAccount(Account account)
	{
		var existingAccount = await _accountService.GetAccountByUsername(account.Username);

		if (existingAccount?.IsActive == "N") 
			return (false, null!, null!, "Account not allow to be active.");
		if (existingAccount == null) 
			return (false, null!, null!, "Invalid Username.");
		if (!PasswordHasher.VerifyPassword(account.Password, existingAccount.Password)) 
			return (false, null!, null!, "Invalid Password.");

		// Check if password needs rehashing
		if (PasswordHasher.NeedsRehash(existingAccount.Password))
		{
			existingAccount.Password = PasswordHasher.HashPassword(account.Password);
			await _accountService.UpdateAccount(existingAccount);
		}

		// Generate tokens
		var accessToken = await GenerateJwtToken(existingAccount);
		var refreshToken = GenerateRefreshToken();

		// Store refresh token in Redis (7 days expiry)
		await StoreRefreshToken(existingAccount.AccountId, refreshToken);

		return (true, accessToken, refreshToken, "Successfully login");
	}

	public async Task<(bool ForgotPasswordState, string ResultMessage)> ForgotPassword(string username, string email)
	{
		var accountByUsername = await _accountService.GetAccountByUsername(username);
		if (accountByUsername == null) return (false, "Username not found");

		var accountByEmail = await _accountService.GetAccountByEmail(email);
		if (accountByEmail == null) return (false, "Email address not found");

		if (accountByUsername.AccountId != accountByEmail.AccountId)
			return (false, "Username and email do not match");

		if (accountByUsername.IsActive == "N")
			return (false, "Account is not active");

		var tempPassword = Guid.NewGuid().ToString("N")[..8];
		accountByUsername.Password = PasswordHasher.HashPassword(tempPassword);
		await _accountService.UpdateAccount(accountByUsername);

		return (true, $"Temporary password has been generated: {tempPassword}");
	}

	public async Task<string> GenerateJwtToken(Account account)
	{
		var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
		var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

		var role = await _roleService.GetRoleByAccountId(account.AccountId);
		var claims = new[]
		{
			new Claim(ClaimTypes.NameIdentifier, account.AccountId.ToString()),
			new Claim(ClaimTypes.Name, account.Username),
			new Claim(ClaimTypes.Role, role.Name),
			new Claim(ClaimTypes.Email, account.Email),
			new Claim("IsActive", account.IsActive),
			new Claim("Permission", role.Permission.ToString())
		};

		var token = new JwtSecurityToken(
			issuer: _configuration["Jwt:Issuer"],
			audience: _configuration["Jwt:Audience"],
			claims: claims,
			expires: DateTime.UtcNow.AddMinutes(30), // Access token: 30 minutes
			signingCredentials: credentials
		);

		return new JwtSecurityTokenHandler().WriteToken(token);
	}

	public string GenerateRefreshToken()
	{
		var randomNumber = new byte[64];
		using var rng = RandomNumberGenerator.Create();
		rng.GetBytes(randomNumber);
		return Convert.ToBase64String(randomNumber);
	}

	public async Task<(bool Success, string AccessToken, string NewRefreshToken, string Message)> RefreshAccessToken(string refreshToken)
	{
		// Get account ID from Redis using refresh token
		var accountIdStr = await _cacheService.GetAsync<string>($"{RefreshTokenPrefix}{refreshToken}");
		
		if (string.IsNullOrEmpty(accountIdStr))
		{
			return (false, null!, null!, "Invalid or expired refresh token");
		}

		if (!int.TryParse(accountIdStr, out var accountId))
		{
			return (false, null!, null!, "Invalid refresh token data");
		}

		var account = await _accountService.GetAccountById(accountId);
		if (account == null || account.IsActive == "N")
		{
			return (false, null!, null!, "Account not found or inactive");
		}

		// Revoke old refresh token
		await RevokeRefreshToken(refreshToken);

		// Generate new tokens
		var newAccessToken = await GenerateJwtToken(account);
		var newRefreshToken = GenerateRefreshToken();

		// Store new refresh token
		await StoreRefreshToken(accountId, newRefreshToken);

		return (true, newAccessToken, newRefreshToken, "Token refreshed successfully");
	}

	public async Task RevokeRefreshToken(string refreshToken)
	{
		// Get account ID before removing
		var accountIdStr = await _cacheService.GetAsync<string>($"{RefreshTokenPrefix}{refreshToken}");
		
		// Remove refresh token from Redis
		await _cacheService.RemoveAsync($"{RefreshTokenPrefix}{refreshToken}");

		// Remove from account's token list
		if (!string.IsNullOrEmpty(accountIdStr))
		{
			var tokenList = await _cacheService.GetAsync<List<string>>($"{AccountTokensPrefix}{accountIdStr}");
			if (tokenList != null)
			{
				tokenList.Remove(refreshToken);
				if (tokenList.Count > 0)
				{
					await _cacheService.SetAsync($"{AccountTokensPrefix}{accountIdStr}", tokenList, TimeSpan.FromDays(7));
				}
				else
				{
					await _cacheService.RemoveAsync($"{AccountTokensPrefix}{accountIdStr}");
				}
			}
		}
	}

	public async Task RevokeAllRefreshTokens(int accountId)
	{
		// Get all tokens for this account
		var tokenList = await _cacheService.GetAsync<List<string>>($"{AccountTokensPrefix}{accountId}");
		
		if (tokenList != null)
		{
			// Remove each token
			foreach (var token in tokenList)
			{
				await _cacheService.RemoveAsync($"{RefreshTokenPrefix}{token}");
			}
		}

		// Remove the account's token list
		await _cacheService.RemoveAsync($"{AccountTokensPrefix}{accountId}");
	}

	public int GetLoginAccountId(ClaimsPrincipal user)
	{
		return int.Parse(user.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value ?? "0");
	}

	// Private helper to store refresh token in Redis
	private async Task StoreRefreshToken(int accountId, string refreshToken)
	{
		var expiry = TimeSpan.FromDays(7); // Refresh token: 7 days

		// Store token -> accountId mapping
		await _cacheService.SetAsync($"{RefreshTokenPrefix}{refreshToken}", accountId.ToString(), expiry);

		// Add to account's token list (for revoking all tokens)
		var tokenList = await _cacheService.GetAsync<List<string>>($"{AccountTokensPrefix}{accountId}") ?? new List<string>();
		tokenList.Add(refreshToken);
		await _cacheService.SetAsync($"{AccountTokensPrefix}{accountId}", tokenList, expiry);
	}
}
