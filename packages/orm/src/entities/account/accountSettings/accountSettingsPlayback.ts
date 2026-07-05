import type { Relation } from 'typeorm';
import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import type { MediaTypePreference } from '@podverse/helpers';

import type { AccountSettings } from './accountSettings.js';

@Entity()
export class AccountSettingsPlayback {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'account_settings_id', unique: true })
  account_settings_id!: number;

  @OneToOne(
    'AccountSettings',
    (accountSettings: AccountSettings) => accountSettings.account_settings_playback,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({ name: 'account_settings_id' })
  account_settings!: Relation<AccountSettings>;

  @Column({ type: 'varchar', name: 'preferred_media_type', default: 'video' })
  preferred_media_type!: MediaTypePreference;

  // Postgres `real` is returned by node-pg as a JS number (unlike `numeric`, which
  // comes back as a string), so this maps cleanly to a number DTO field.
  @Column({ type: 'real', name: 'preferred_playback_speed', default: 1.0 })
  preferred_playback_speed!: number;
}
