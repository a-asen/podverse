import type { DTOAccount } from '@podverse/helpers';

import type { ApiRequestService } from '../_request.js';
import { reqAuthMe } from '../auth/auth.js';

type ReqHiddenItemParams = {
  item_id_text: string;
};

export async function reqAccountHideItem(
  api: ApiRequestService,
  params: ReqHiddenItemParams
): Promise<DTOAccount> {
  await api.apiRequest({
    path: '/account/hide/item',
    method: 'POST',
    data: {
      item_id_text: params.item_id_text,
    },
    config: { withCredentials: true },
  });

  return reqAuthMe(api);
}

export async function reqAccountUnhideItem(
  api: ApiRequestService,
  params: ReqHiddenItemParams
): Promise<DTOAccount> {
  await api.apiRequest({
    path: '/account/unhide/item',
    method: 'POST',
    data: {
      item_id_text: params.item_id_text,
    },
    config: { withCredentials: true },
  });

  return reqAuthMe(api);
}
