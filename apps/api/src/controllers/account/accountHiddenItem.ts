import { ensureAuthenticated, getAuthenticatedUser } from '@api/lib/auth/index.js';
import { itemIdTextParamSchema, validateBodyObject } from '@api/lib/validation/index.js';
import type { Request, Response } from 'express';
import Joi from 'joi';

import { AccountHiddenItemService } from '@podverse/orm';

import { handleGenericErrorResponse } from '../helpers/error.js';

class AccountHiddenItemController {
  private static accountHiddenItemService = new AccountHiddenItemService();

  static async hideItem(req: Request, res: Response): Promise<void> {
    ensureAuthenticated(
      req,
      res,
      async () => {
        validateBodyObject(Joi.object(itemIdTextParamSchema), req, res, async () => {
          const account = getAuthenticatedUser(req);
          const { item_id_text } = req.body as { item_id_text: string };

          try {
            await AccountHiddenItemController.accountHiddenItemService.hideItem(
              account.id,
              item_id_text
            );
            res.status(201).json({ message: 'Successfully hid item' });
          } catch (err) {
            handleGenericErrorResponse(res, err);
          }
        });
      },
      { skipMembershipStatus: true }
    );
  }

  static async unhideItem(req: Request, res: Response): Promise<void> {
    ensureAuthenticated(
      req,
      res,
      async () => {
        validateBodyObject(Joi.object(itemIdTextParamSchema), req, res, async () => {
          const account = getAuthenticatedUser(req);
          const { item_id_text } = req.body as { item_id_text: string };

          try {
            await AccountHiddenItemController.accountHiddenItemService.unhideItem(
              account.id,
              item_id_text
            );
            res.status(204).end();
          } catch (err) {
            handleGenericErrorResponse(res, err);
          }
        });
      },
      { skipMembershipStatus: true }
    );
  }
}

export { AccountHiddenItemController };
