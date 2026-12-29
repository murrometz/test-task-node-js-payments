import { Args, Query, Resolver } from '@nestjs/graphql';
import { UserDto } from './wallet.dto.ts';
import { WalletService } from './wallet.service.ts';

@Resolver(() => UserDto)
export class WalletResolver {
  constructor(private readonly wallet: WalletService) {}

  @Query(() => UserDto, { nullable: true })
  user(@Args('name') name: string): Promise<UserDto | null> {
    return this.wallet.findUserByName(name);
  }
}
