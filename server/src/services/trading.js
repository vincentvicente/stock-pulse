import prisma from '../lib/db.js';

/** Round to 2 decimal places to avoid floating-point drift */
function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Execute a trade (buy or sell) within a virtual account.
 * Uses a Prisma transaction to ensure atomicity.
 *
 * @param {string} accountId - Virtual account ID
 * @param {string} symbol - Ticker symbol (e.g. "AAPL")
 * @param {'buy'|'sell'} direction - Trade direction
 * @param {number} quantity - Number of shares (positive integer)
 * @param {number} price - Price per share (positive, finite)
 * @param {string} orderType - Order type ("market" or "limit")
 * @returns {Promise<object>} The created TradeOrder record
 */
export async function executeTrade(accountId, symbol, direction, quantity, price, orderType = 'market') {
  if (direction !== 'buy' && direction !== 'sell') {
    throw new Error('Direction must be buy or sell');
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity must be positive');
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Price must be positive');
  }

  return prisma.$transaction(async (tx) => {
    const account = await tx.virtualAccount.findUniqueOrThrow({
      where: { id: accountId },
    });

    if (direction === 'buy') {
      const totalCost = round2(quantity * price);
      if (totalCost > account.currentCash) {
        throw new Error('Insufficient cash');
      }

      // Deduct cash atomically
      await tx.virtualAccount.update({
        where: { id: accountId },
        data: { currentCash: { decrement: totalCost } },
      });

      // Upsert holding
      const existingHolding = await tx.portfolioHolding.findUnique({
        where: { accountId_symbol: { accountId, symbol } },
      });

      if (existingHolding) {
        const newQuantity = existingHolding.quantity + quantity;
        const newAvgCost = round2(
          (existingHolding.quantity * existingHolding.avgCost + quantity * price) / newQuantity
        );
        await tx.portfolioHolding.update({
          where: { id: existingHolding.id },
          data: { quantity: newQuantity, avgCost: newAvgCost },
        });
      } else {
        await tx.portfolioHolding.create({
          data: {
            accountId,
            symbol,
            quantity,
            avgCost: round2(price),
          },
        });
      }
    } else {
      // SELL
      const holding = await tx.portfolioHolding.findUnique({
        where: { accountId_symbol: { accountId, symbol } },
      });

      if (!holding || holding.quantity < quantity) {
        throw new Error('Insufficient shares');
      }

      const proceeds = round2(quantity * price);

      // Add proceeds atomically
      await tx.virtualAccount.update({
        where: { id: accountId },
        data: { currentCash: { increment: proceeds } },
      });

      // Reduce or delete holding
      const remainingQuantity = holding.quantity - quantity;
      if (remainingQuantity === 0) {
        await tx.portfolioHolding.delete({
          where: { id: holding.id },
        });
      } else {
        await tx.portfolioHolding.update({
          where: { id: holding.id },
          data: { quantity: remainingQuantity },
        });
      }
    }

    // Create filled order (shared by both buy and sell)
    const order = await tx.tradeOrder.create({
      data: {
        accountId,
        symbol,
        direction,
        orderType,
        quantity,
        price,
        status: 'filled',
        filledAt: new Date(),
      },
    });

    return order;
  });
}

/**
 * Get an account overview including holdings.
 *
 * @param {string} accountId - Virtual account ID
 * @returns {Promise<object>} Account details with holdings
 */
export async function getAccountOverview(accountId) {
  const account = await prisma.virtualAccount.findUniqueOrThrow({
    where: { id: accountId },
    include: { holdings: true },
  });

  return account;
}

/**
 * Reset a virtual account to its initial state.
 * Deletes all holdings and orders, restores cash to initialCapital,
 * and increments resetCount.
 *
 * @param {string} accountId - Virtual account ID
 * @returns {Promise<object>} The updated account
 */
export async function resetAccount(accountId) {
  return prisma.$transaction(async (tx) => {
    // Delete all holdings for this account
    await tx.portfolioHolding.deleteMany({
      where: { accountId },
    });

    // Delete all orders for this account
    await tx.tradeOrder.deleteMany({
      where: { accountId },
    });

    // Fetch the account to get initialCapital
    const account = await tx.virtualAccount.findUniqueOrThrow({
      where: { id: accountId },
    });

    // Reset cash and increment resetCount
    const updated = await tx.virtualAccount.update({
      where: { id: accountId },
      data: {
        currentCash: account.initialCapital,
        resetCount: account.resetCount + 1,
      },
    });

    return updated;
  });
}
