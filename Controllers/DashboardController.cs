using System.Runtime.CompilerServices;
using Application.Common;
using Application.Interfaces;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace EpicGameWebAppStore.Controllers;

[Authorize(Roles = "Admin, Moderator, Editor")]
[Route("[controller]")]
public class DashboardController : _BaseController
{
    private readonly IAuthorizationServices _authorizationServices;
    private readonly IAuthenticationServices _authenticationServices;

    private readonly IAccountService _accountService;
    private readonly IRoleService _roleService;
    private readonly IGameService _gameService;
    private readonly ICartService _cartService;
    
    public DashboardController(
        IAuthorizationServices authorizationServices,
        IAuthenticationServices authenticationServices,
        IAccountService accountService,
        IRoleService roleService,
        IGameService gameService,
        ICartService cartService) : base(authorizationServices)
    {
        _authorizationServices = authorizationServices;
        _authenticationServices = authenticationServices;

        _accountService = accountService;
        _roleService = roleService;

        _gameService = gameService;
        _cartService = cartService;
    }
    
    /// <summary>
    /// Migrate all plaintext passwords to hashed passwords (Admin only)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost("MigratePasswords")]
    public async Task<ActionResult<ApiResponse<object>>> MigratePasswords()
    {
        var migrationHelper = new PasswordMigrationHelper(_accountService);
        var migratedCount = await migrationHelper.MigrateAllPasswords();
        
        return Ok(ApiResponse<object>.Ok(new { migratedCount }, $"Successfully migrated {migratedCount} passwords"));
    }
    
    /// <summary>
    /// Get dashboard statistics
    /// </summary>
    [HttpGet("Stats")]
    public async Task<ActionResult<ApiResponse<object>>> GetStats()
    {
        var accounts = await _accountService.GetAllAccounts();
        var games = await _gameService.GetAllGame();
        var carts = await _cartService.GetAllCarts();
        
        var stats = new
        {
            totalAccounts = accounts.Count(),
            totalGames = games.Count(),
            totalCarts = carts.Count(),
            completedOrders = carts.Count(c => c.CartStatus == "Completed"),
            activeOrders = carts.Count(c => c.CartStatus == "Active")
        };
        
        return Ok(ApiResponse<object>.Ok(stats, "Dashboard statistics retrieved"));
    }
}