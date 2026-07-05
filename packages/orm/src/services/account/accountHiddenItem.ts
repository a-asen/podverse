import { AccountHiddenItem } from '@orm/entities/account/accountHiddenItem.js';
import { AccountService } from '@orm/services/account/account.js';
import { BaseManyService } from '@orm/services/base/baseManyService.js';
import { ItemService } from '@orm/services/item/item.js';
import type { EntityManager, FindManyOptions } from 'typeorm';

export class AccountHiddenItemService extends BaseManyService<AccountHiddenItem, 'account'> {
  private accountService: AccountService;
  private itemService: ItemService;

  constructor(transactionalEntityManager?: EntityManager) {
    super(AccountHiddenItem, 'account', transactionalEntityManager);
    this.accountService = new AccountService();
    this.itemService = new ItemService();
  }

  async getHiddenItems(
    account_id: number,
    config?: FindManyOptions<AccountHiddenItem>
  ): Promise<AccountHiddenItem[]> {
    const account = await this.accountService.get(account_id);
    if (!account) {
      throw new Error('Account not found.');
    }
    return this._getAll(account, config);
  }

  async hideItem(account_id: number, item_id_text: string): Promise<AccountHiddenItem> {
    const account = await this.accountService.get(account_id);
    if (!account) {
      throw new Error('Account not found.');
    }

    const item = await this.itemService.getByIdText(item_id_text);
    if (!item) {
      throw new Error('Item not found.');
    }

    return this._update(account, ['account_id', 'item_id'], { item_id: item.id });
  }

  async unhideItem(account_id: number, item_id_text: string): Promise<void> {
    const account = await this.accountService.get(account_id);
    if (!account) {
      throw new Error('Account not found.');
    }

    const item = await this.itemService.getByIdText(item_id_text);
    if (!item) {
      throw new Error('Item not found.');
    }

    return this._delete(account, { item_id: item.id });
  }
}
