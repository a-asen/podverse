-- 0002 migration

-- Per-account hidden episodes/items, so the "hide episode" filter syncs across
-- devices for logged-in users. Composite (account_id, item_id) join table,
-- mirroring account_following_channel.

CREATE TABLE public.account_hidden_item (
  account_id integer NOT NULL,
  item_id integer NOT NULL
);

ALTER TABLE ONLY public.account_hidden_item
  ADD CONSTRAINT account_hidden_item_pkey PRIMARY KEY (account_id, item_id);

CREATE INDEX idx_account_hidden_item_account_id ON public.account_hidden_item USING btree (account_id);

CREATE INDEX idx_account_hidden_item_item_id ON public.account_hidden_item USING btree (item_id);

ALTER TABLE ONLY public.account_hidden_item
  ADD CONSTRAINT account_hidden_item_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.account(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.account_hidden_item
  ADD CONSTRAINT account_hidden_item_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.item(id) ON DELETE CASCADE;
