using System.Security.Claims;
using Domain.Entities;

namespace Application.Interfaces;

public interface IAuthenticationServices
{
	// ACTION: Get current login Account
	int GetLoginAccountId(ClaimsPrincipal user);

	// ACTION: Validate Account Credential
	Task<bool> ValidateAccountCredential(string username, string password);

	// ACTION: Register Account
	Task<(bool RegisterStage, string ResultMessage)> RegisterAccount(Account account, string confirmPassword);

	// ACTION: Login Account (returns access token + refresh token)
	Task<(bool LoginState, string AccessToken, string RefreshToken, string ResultMessage)> LoginAccount(Account account);

	// ACTION: Forgot Password
	Task<(bool ForgotPasswordState, string ResultMessage)> ForgotPassword(string username, string email);

	// ACTION: Generate JWT Access Token
	Task<string> GenerateJwtToken(Account account);

	// ACTION: Generate Refresh Token
	string GenerateRefreshToken();

	// ACTION: Refresh Access Token using Refresh Token
	Task<(bool Success, string AccessToken, string NewRefreshToken, string Message)> RefreshAccessToken(string refreshToken);

	// ACTION: Revoke Refresh Token (logout)
	Task RevokeRefreshToken(string refreshToken);

	// ACTION: Revoke All Refresh Tokens for Account
	Task RevokeAllRefreshTokens(int accountId);
}
