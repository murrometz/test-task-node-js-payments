import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { AccountDto, UserDto } from './wallet.dto.js';
import { PrismaService } from '../prisma/prisma.service.ts';

/**
 * 1. balance = settled funds only; HELD debits stay on the account until a
 *    follow-up transaction (parent_id) resolves them:
 *       COMPLETED moves the money,
 *       FAILED releases it.
 * available = balance minus those open holds.
 *
 * Incoming HELD transfers are pending incomes — not spendable either.
 *
 * 2. Sums run as numeric in SQL (raw float adds give 5123.679999999999)
 *
 * So we need to cast them to text: $queryRaw gives Decimal.js, which strips trailing
 * zeros ("0.00" -> "0"), but we want "0.00" for an empty account.
 */
const ACCOUNT_BALANCES_SQL = `
  SELECT
    a.id,
    a.currency,
    (COALESCE(credit.amount, 0::numeric(24, 2))
      - COALESCE(debit.amount, 0::numeric(24, 2)))::text AS balance,
    (COALESCE(credit.amount, 0::numeric(24, 2))
      - COALESCE(debit.amount, 0::numeric(24, 2))
      - COALESCE(hold.amount, 0::numeric(24, 2)))::text  AS available
  FROM accounts a
  LEFT JOIN (
    SELECT account_to, SUM(amount::numeric(24, 2)) AS amount
    FROM transactions
    WHERE status = 'COMPLETED'
      AND account_from IS DISTINCT FROM account_to
    GROUP BY account_to
  ) credit ON credit.account_to = a.id
  LEFT JOIN (
    SELECT account_from, SUM(amount::numeric(24, 2)) AS amount
    FROM transactions
    WHERE status = 'COMPLETED'
      AND account_to IS DISTINCT FROM account_from
    GROUP BY account_from
  ) debit ON debit.account_from = a.id
  LEFT JOIN (
    SELECT t.account_from, SUM(t.amount::numeric(24, 2)) AS amount
    FROM transactions t
    WHERE t.status = 'HELD'
      AND NOT EXISTS (
        SELECT 1 FROM transactions c WHERE c.parent_id = t.id
      )
    GROUP BY t.account_from
  ) hold ON hold.account_from = a.id
`;

interface BalanceRow {
  id: number;
  currency: string;
  balance: string;
  available: string;
}

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByName(name: string): Promise<UserDto | null> {
    return this.prisma.user.findFirst({ where: { name }, select: { id: true, name: true } });
  }

  async findAccountsWithBalances(userId: number): Promise<AccountDto[]> {
    const rows = await this.prisma.$queryRaw<BalanceRow[]>`
      ${Prisma.raw(ACCOUNT_BALANCES_SQL)}
      WHERE a.user_id = ${userId}
      ORDER BY a.id
    `;

    return rows.map(({ id, currency, balance, available }) => ({
      id,
      currency,
      balance,
      available,
    }));
  }
}
