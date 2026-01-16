using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers.EndUser;

[Authorize]
[ApiController]
[Route("Profile/[controller]")]
public class ProfileUser : _BaseController
{
	private readonly IAccountService _accountService;
	private readonly IAccountGameService _accountGameService;
	private readonly ICartService _cartService;
	private readonly ICartdetailService _cartdetailService;
	private readonly IGameService _gameService;
	private readonly IAuthorizationServices _authorizationServices;

	public ProfileUser(
		IAccountService accountService,
		IAccountGameService accountGameService,
		ICartService cartService,
		ICartdetailService cartdetailService,
		IGameService gameService,
		IAuthorizationServices authorizationServices) 
		: base(authorizationServices)
	{
		_accountService = accountService;
		_accountGameService = accountGameService;
		_cartService = cartService;
		_cartdetailService = cartdetailService;
		_gameService = gameService;
		_authorizationServices = authorizationServices;
	}

    [HttpGet("GetProfile")]
    public async Task<ActionResult<ApiResponse<Account>>> GetProfile()
    {
        var currentAccount = GetCurrentDetailAccount();
        var profile = await _accountService.GetAccountById(currentAccount.AccountId);
        
        if (profile == null)
            return NotFound(ApiResponse<Account>.NotFound("Profile not found"));
            
        return Ok(ApiResponse<Account>.Ok(profile, "Profile retrieved successfully"));
    }

    [HttpGet("GetCartList")]
    public async Task<ActionResult<ApiResponse<object>>> GetCartList()
    {
        var currentAccount = GetCurrentDetailAccount();
        var carts = await _cartService.GetCartsByAccountId(currentAccount.AccountId);

        var formattedResponse = new
        {
            accountId = currentAccount.AccountId,
            name = currentAccount.Username,
            cart = carts.Select(c => new
            {
                cartId = c.CartId,
                cartStatus = c.CartStatus,
                paymentMethodId = c.PaymentMethodId,
                paymentMethod = c.PaymentMethod?.Name ?? "N/A",
                createdAt = c.CreatedOn?.ToString("yyyy-MM-dd HH:mm:ss") ?? "N/A",
                total = c.TotalAmount,
                cartDetails = c.Cartdetails.Select(cd => new
                {
                    cartDetailId = cd.CartDetailId,
                    cartDetail = new
                    {
                        gameId = cd.Game?.GameId ?? 0,
                        title = cd.Game?.Title ?? "Unknown",
                        price = cd.Price,
                        discount = cd.Discount
                    }
                }).ToList()
            }).ToList()
        };

        return Ok(ApiResponse<object>.Ok(formattedResponse, "Cart list retrieved successfully"));
    }

    [HttpPut("UpdateProfile")]
    public async Task<ActionResult<ApiResponse<Account>>> UpdateProfile([FromBody] Account updatedAccount)
    {
        var currentAccount = GetCurrentDetailAccount();
        updatedAccount.AccountId = currentAccount.AccountId;
        
        // Hash password if changed
        var existingAccount = await _accountService.GetAccountById(currentAccount.AccountId);
        if (existingAccount != null && updatedAccount.Password != existingAccount.Password)
        {
            updatedAccount.Password = PasswordHasher.HashPassword(updatedAccount.Password);
        }
        
        var result = await _accountService.UpdateAccount(updatedAccount);
        return Ok(ApiResponse<Account>.Ok(result, "Profile updated successfully"));
    }

    [HttpGet("GetPurchaseHistory")]
    public async Task<ActionResult<ApiResponse<IEnumerable<Cart>>>> GetPurchaseHistory()
    {
        var currentAccount = GetCurrentDetailAccount();
        var purchaseHistory = await _cartService.GetCompleteCartByAccountId(currentAccount.AccountId);
        return Ok(ApiResponse<IEnumerable<Cart>>.Ok(purchaseHistory, "Purchase history retrieved successfully"));
    }

    [HttpGet("GetOwnedGames")]
    public async Task<ActionResult<ApiResponse<IEnumerable<AccountGame>>>> GetOwnedGames()
    {
        var currentAccount = GetCurrentDetailAccount();
        var ownedGames = await _accountGameService.GetAccountGameByAccountId(currentAccount.AccountId);
        return Ok(ApiResponse<IEnumerable<AccountGame>>.Ok(ownedGames, "Owned games retrieved successfully"));
    }

    [HttpGet("GetActiveCart")]
    public async Task<ActionResult<ApiResponse<object>>> GetActiveCart()
    {
        var currentAccount = GetCurrentDetailAccount();
        var (activeCart, message) = await _cartService.GetLatestCart(currentAccount.AccountId);
        
        if (activeCart == null)
            return NotFound(ApiResponse<object>.NotFound(message));
            
        return Ok(ApiResponse<object>.Ok(activeCart, "Active cart retrieved successfully"));
    }

    [HttpGet("GetCartDetails/{cartId}")]
    public async Task<ActionResult<ApiResponse<Cart>>> GetCartDetails(int cartId)
    {
        var currentAccount = GetCurrentDetailAccount();
        var cartDetails = await _cartService.GetCartById(cartId);

		if (cartDetails == null)
            return NotFound(ApiResponse<Cart>.NotFound("Cart not found"));
            
        // Verify cart belongs to current user
        if (cartDetails.AccountId != currentAccount.AccountId)
            return Unauthorized(ApiResponse<Cart>.Unauthorized("You don't have access to this cart"));

        return Ok(ApiResponse<Cart>.Ok(cartDetails, "Cart details retrieved successfully"));
    }
}

