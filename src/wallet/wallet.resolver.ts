import { Args, Query, Resolver, ResolveField, Parent } from '@nestjs/graphql';
import { AccountDto, UserDto } from './wallet.dto.ts';
import { WalletService } from './wallet.service.ts';

@Resolver(() => UserDto)
export class WalletResolver {
  constructor(private readonly wallet: WalletService) {}

  @Query(() => UserDto, { nullable: true })
  user(@Args('name') name: string): Promise<UserDto | null> {
    return this.wallet.findUserByName(name);
  }

  @ResolveField(() => [AccountDto])
  accounts(@Parent() user: UserDto): Promise<AccountDto[]> {
    return this.wallet.findAccountsWithBalances(user.id);
  }
}
