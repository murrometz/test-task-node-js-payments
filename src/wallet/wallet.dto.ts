import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserDto {
  @Field(() => ID)
  id!: number;

  @Field()
  name!: string;
}

@ObjectType()
export class AccountDto {
  @Field(() => ID)
  id!: number;

  @Field()
  currency!: string;

  /** Settled funds on the account, as a decimal string. */
  @Field()
  balance!: string;

  /** Spendable funds: balance minus open holds, as a decimal string. */
  @Field()
  available!: string;
}
