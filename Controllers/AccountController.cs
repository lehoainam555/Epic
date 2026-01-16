using System.Security.Claims;
using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using EpicGameWebAppStore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers;

[Authorize(Roles = "Admin, Moderator")]
[Route("[controller]")]
[ApiController]
public class AccountController : _BaseController
{
	private readonly IAccountService _accountService;
	private readonly IRoleService _roleService;

	public AccountController(IAccountService accountService, IRoleService roleService, IAuthorizationServices authorizationServices)
		: base(authorizationServices)
	{
		_accountService = accountService;
		_roleService = roleService;
	}

	[HttpPost("AddAccount")]
	public async Task<IActionResult> AddAccount([FromBody] Account account)
	{
		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<Account>.Fail("Validation failed", 
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		// Hash password before saving
		account.Password = PasswordHasher.HashPassword(account.Password);
		var createdAccount = await _accountService.AddAccount(account);
		return CreatedAtAction(nameof(GetAccountById), new { accountId = createdAccount.AccountId }, 
			ApiResponse<Account>.Ok(createdAccount, "Account created successfully"));
	}

	// GET: Get all account
	[HttpGet("GetAll")]
	public async Task<ActionResult<ApiResponse<IEnumerable<Account>>>> GetAll()
	{
		var accountList = await _accountService.GetAllAccounts();
		return Ok(ApiResponse<IEnumerable<Account>>.Ok(accountList, "Accounts retrieved successfully"));
	}

	// GET: Get account by accountID
	[HttpGet("GetById/{accountId}")]
	public async Task<ActionResult<ApiResponse<Account>>> GetAccountById(int accountId)
	{
		var account = await _accountService.GetAccountById(accountId);

		if (account == null)
		{
			return NotFound(ApiResponse<Account>.NotFound("Account not found"));
		}

		return Ok(ApiResponse<Account>.Ok(account, "Account found"));
	}

	// PUT: Update specific account base on accountID
	[HttpPut("UpdateAccount/{accountId}")]
	public async Task<ActionResult<ApiResponse<Account>>> UpdateAccount(int accountId, [FromBody] AccountFormModel accountFormModel)
	{
		await CheckPermission("update");

		var checkAccount = await _accountService.GetAccountById(accountId);
		if (checkAccount == null)
		{
			return NotFound(ApiResponse<Account>.NotFound("Account not found"));
		}

		if (!ModelState.IsValid)
		{
			return BadRequest(ApiResponse<Account>.Fail("Validation failed",
				ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
		}

		// Check if username is already taken by another account
		var checkUsername = await _accountService.GetAccountByUsername(accountFormModel.Username);
		if (checkUsername != null && checkUsername.AccountId != accountId)
		{
			return BadRequest(ApiResponse<Account>.Fail("Username is already taken"));
		}

		// Check if email is already taken by another account
		var checkEmail = await _accountService.GetAccountByEmail(accountFormModel.Email);
		if (checkEmail != null && checkEmail.AccountId != accountId)
		{
			return BadRequest(ApiResponse<Account>.Fail("Email is already taken"));
		}

		var checkRole = await _roleService.GetRoleById(accountFormModel.RoleId);
		if (checkRole == null)
		{
			return NotFound(ApiResponse<Account>.NotFound("Role not found"));
		}

		// Hash password if it was changed
		var hashedPassword = accountFormModel.Password != checkAccount.Password 
			? PasswordHasher.HashPassword(accountFormModel.Password) 
			: checkAccount.Password;

		var account = new Account
		{
			AccountId = accountId,
			Username = accountFormModel.Username,
			Password = hashedPassword,
			Email = accountFormModel.Email,
			RoleId = accountFormModel.RoleId,
			Role = checkRole,
			IsActive = accountFormModel.IsActive,
			CreatedOn = checkAccount.CreatedOn
		};

		await _accountService.UpdateAccount(account);
		return Ok(ApiResponse<Account>.Ok(account, "Account updated successfully"));
	}

	// DELETE: Delete account base on accountID
	[HttpDelete("DeleteAccount")]
	public async Task<ActionResult<ApiResponse<object>>> DeleteAccount([FromQuery] int accountId)
	{
		var account = await _accountService.GetAccountById(accountId);

		if (account == null)
		{
			return NotFound(ApiResponse<object>.NotFound("Account not found"));
		}

		await _accountService.DeleteAccount(accountId);
		return Ok(ApiResponse<object>.Ok("Account deleted successfully"));
	}
}
