using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using EpicGameWebAppStore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers;

[Route("[controller]")]
[ApiController]
public class AuthController : _BaseController
{
	private readonly IAuthenticationServices _authenticationServices;
	private readonly IAuthorizationServices _authorizationServices;
	private readonly IAccountService _accountService;
	private readonly IRoleService _roleService;

	public AuthController(
		IAuthorizationServices authorizationServices,
		IAuthenticationServices authenticationServices,
		IAccountService accountService,
		IRoleService roleService) : base(authorizationServices)
	{
		_authenticationServices = authenticationServices;
		_authorizationServices = authorizationServices;
		_accountService = accountService;
		_roleService = roleService;
	}

	[Authorize]
	[HttpGet("Logout")]
	public ActionResult Logout()
	{
		var checkLoginAccount = _authenticationServices.GetLoginAccountId(User);
		if (checkLoginAccount == 0)
		{
			return BadRequest(ApiResponse<object>.Fail("Current login account not found"));
		}

		return Ok(ApiResponse<object>.Ok("Successfully logged out"));
	}

	[HttpGet("AccessDenied")]
	[ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
	public ActionResult AccessDenied()
	{
		return Unauthorized(ApiResponse<object>.Unauthorized("Access Denied: You don't have permission to access this resource"));
	}

	// POST: Auth/RegisterConfirm
	[HttpPost("RegisterConfirm")]
	public async Task<ActionResult<ApiResponse<object>>> RegisterConfirm([FromBody] RegisterViewModel registerViewModel)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<object>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		var account = new Account
		{
			Username = registerViewModel.Username,
			Password = registerViewModel.Password,
			Email = registerViewModel.Email
		};

		var (registerStage, resultMessage) = await _authenticationServices.RegisterAccount(account, registerViewModel.ConfirmPassword);

		if (!registerStage)
		{
			return BadRequest(ApiResponse<object>.Fail(resultMessage));
		}

		return Ok(ApiResponse<object>.Ok("Registration successful"));
	}

	// POST: Auth/LoginConfirm
	[HttpPost("LoginConfirm")]
	[ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
	public async Task<ActionResult<ApiResponse<object>>> LoginConfirm([FromBody] LoginViewModel loginViewModel)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<object>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		var account = new Account
		{
			Username = loginViewModel.Username,
			Password = loginViewModel.Password
		};

		var (loginState, accessToken, refreshToken, resultMessage) = await _authenticationServices.LoginAccount(account);

		if (!loginState)
		{
			return BadRequest(ApiResponse<object>.Fail(resultMessage));
		}

		return Ok(new ApiResponse<object>
		{
			Success = true,
			Message = resultMessage,
			Data = new
			{
				accountToken = accessToken,
				refreshToken = refreshToken,
				username = account.Username,
				expiresIn = 1800 // 30 minutes in seconds
			}
		});
	}

	// POST: Auth/RefreshToken
	[HttpPost("RefreshToken")]
	public async Task<ActionResult<ApiResponse<object>>> RefreshToken([FromBody] RefreshTokenRequest request)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<object>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		var (success, accessToken, newRefreshToken, message) = 
			await _authenticationServices.RefreshAccessToken(request.RefreshToken);

		if (!success)
		{
			return Unauthorized(ApiResponse<object>.Unauthorized(message));
		}

		return Ok(new ApiResponse<object>
		{
			Success = true,
			Message = message,
			Data = new
			{
				accountToken = accessToken,
				refreshToken = newRefreshToken,
				expiresIn = 1800 // 30 minutes in seconds
			}
		});
	}

	// POST: Auth/RevokeToken (Logout with refresh token)
	[Authorize]
	[HttpPost("RevokeToken")]
	public async Task<ActionResult<ApiResponse<object>>> RevokeToken([FromBody] RefreshTokenRequest request)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<object>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		await _authenticationServices.RevokeRefreshToken(request.RefreshToken);
		return Ok(ApiResponse<object>.Ok("Token revoked successfully"));
	}

	// POST: Auth/RevokeAllTokens (Logout from all devices)
	[Authorize]
	[HttpPost("RevokeAllTokens")]
	public async Task<ActionResult<ApiResponse<object>>> RevokeAllTokens()
	{
		var accountId = _authenticationServices.GetLoginAccountId(User);
		if (accountId == 0)
		{
			return BadRequest(ApiResponse<object>.Fail("Account not found"));
		}

		await _authenticationServices.RevokeAllRefreshTokens(accountId);
		return Ok(ApiResponse<object>.Ok("All tokens revoked successfully"));
	}
	
	// POST: Auth/ForgotPassword
	[HttpPost("ForgotPassword")]
	public async Task<ActionResult<ApiResponse<object>>> ForgotPassword([FromBody] ForgotPasswordForm forgotPasswordForm)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<object>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		var (success, message) = await _authenticationServices.ForgotPassword(
			forgotPasswordForm.Username, 
			forgotPasswordForm.Email);

		if (!success)
		{
			return BadRequest(ApiResponse<object>.Fail(message));
		}

		return Ok(ApiResponse<object>.Ok(message));
	}
}
