using Application.Common;
using Application.Interfaces;
using Domain.Entities;
using EpicGameWebAppStore.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EpicGameWebAppStore.Controllers.EndUser;

[Authorize]
[ApiController]
[Route("Store/[controller]")]
public class CheckoutPage : _BaseController
{
	private readonly ICartService _cartService;
	private readonly ICartdetailService _cartdetailService;
	private readonly IAuthorizationServices _authorizationServices;
    private readonly IAccountService _accountService;
    private readonly IGameService _gameService;
    private readonly IAccountGameService _accountGameService;

    public CheckoutPage(ICartService cartService,
		ICartdetailService cartdetailService,
		IAuthorizationServices authorizationServices,
        IAccountService accountService,
        IGameService gameService,
        IAccountGameService accountGameService)
		: base(authorizationServices)
	{
		_cartService = cartService;
		_cartdetailService = cartdetailService;
        _accountService = accountService;
        _gameService = gameService;
        _accountGameService = accountGameService;
    }

	[HttpGet("CurrentCartList")]
	public async Task<ActionResult<ApiResponse<Cart>>> GetCurrentCartList()
	{
		var carts = await _cartService.GetActiveCartByAccountId(GetCurrentDetailAccount().AccountId);
		if (carts == null)
		{
			return NotFound(ApiResponse<Cart>.NotFound("No active cart found for this account"));
		}
		return Ok(ApiResponse<Cart>.Ok(carts, "Active cart retrieved successfully"));
	}

	[HttpPost("CompleteCheckout")]
	public async Task<ActionResult<ApiResponse<object>>> CompleteCheckout(int cartId, int paymentMethodId)
	{
		var cart = await _cartService.GetCartsByAccountId(GetCurrentDetailAccount().AccountId);
		var activeCart = cart.FirstOrDefault(c => c.CartStatus == "Active");
		
		if (activeCart == null)
			return NotFound(ApiResponse<object>.NotFound("No active cart found"));

		if (activeCart.AccountId != GetCurrentDetailAccount().AccountId)
			return Unauthorized(ApiResponse<object>.Unauthorized("You don't have access to this cart"));

		await _cartService.CompleteCheckout(cartId, paymentMethodId);
		return Ok(ApiResponse<object>.Ok("Checkout completed successfully"));
	}

	[HttpDelete("RemoveCartItem/{cartDetailId}")]
	public async Task<ActionResult<ApiResponse<object>>> RemoveCartItem(int cartDetailId)
	{
		var cartDetail = await _cartdetailService.GetCartDetailById(cartDetailId);
		if (cartDetail == null)
			return NotFound(ApiResponse<object>.NotFound("Cart item not found"));

		var cart = await _cartService.GetCartById(cartDetail.CartId);
		if (cart?.AccountId != GetCurrentDetailAccount().AccountId)
			return Unauthorized(ApiResponse<object>.Unauthorized("You don't have access to this cart"));

		await _cartdetailService.DeleteCartDetail(cartDetailId);
		return Ok(ApiResponse<object>.Ok("Item removed from cart successfully"));
	}

	[HttpPut("UpdateCartItem/{cartDetailId}")]
	public async Task<ActionResult<ApiResponse<object>>> UpdateCartItem(int cartDetailId, [FromBody] Cartdetail cartDetail)
	{
		var cartDetailToUpdate = await _cartdetailService.GetCartDetailById(cartDetailId);
		if (cartDetailToUpdate == null)
			return NotFound(ApiResponse<object>.NotFound("Cart item not found"));
		
		var cart = await _cartService.GetCartById(cartDetailToUpdate.CartId);
		if (cart?.AccountId != GetCurrentDetailAccount().AccountId)
			return Unauthorized(ApiResponse<object>.Unauthorized("You don't have access to this cart"));
		
		cartDetailToUpdate.Price = cartDetail.Price;
		cartDetailToUpdate.Discount = cartDetail.Discount;
		
		await _cartdetailService.UpdateCartDetail(cartDetailToUpdate);
		return Ok(ApiResponse<object>.Ok("Item updated successfully"));
	}

    [HttpPost("AddAccountGame")]
    public async Task<ActionResult<ApiResponse<AccountGame>>> AddAccountGame([FromBody] AccountGameFormModel accountGameFormModel)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ApiResponse<AccountGame>.Fail("Validation failed",
                ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));
        }

        var checkAccount = await _accountService.GetAccountById(accountGameFormModel.AccountId);
        var checkGame = await _gameService.GetGameById(accountGameFormModel.GameId);

        if (checkAccount == null)
            return NotFound(ApiResponse<AccountGame>.NotFound("Account not found"));

        if (checkGame == null)
            return NotFound(ApiResponse<AccountGame>.NotFound("Game not found"));

        // Check if account already owns this game
        var existingGames = await _accountGameService.GetAccountGameByAccountId(accountGameFormModel.AccountId);
        if (existingGames.Any(g => g.GameId == checkGame.GameId))
        {
            return BadRequest(ApiResponse<AccountGame>.Fail("Account already owns this game"));
        }

        var accountGame = new AccountGame
        {
            AccountId = checkAccount.AccountId,
            GameId = checkGame.GameId,
            DateAdded = DateTime.UtcNow,
        };

        await _accountGameService.AddAccountGame(accountGame);
        return Ok(ApiResponse<AccountGame>.Ok(accountGame, "Game added to account successfully"));
    }
}

