import { Component, inject } from '@angular/core';
import { AccountFiles } from '../../components/account/account-files/account-files';
import { AccountOutreach } from '../../components/account/account-outreach/account-outreach';
import { AccountPassword } from '../../components/account/account-password/account-password';
import { AccountProfile } from '../../components/account/account-profile/account-profile';
import { Hero } from '../../components/ui/hero/hero';
import { SessionManager } from '../../managers/session.manager';

@Component({
  selector: 'app-account',
  imports: [Hero, AccountProfile, AccountFiles, AccountOutreach, AccountPassword],
  templateUrl: './account.html',
})
export class Account {
  protected readonly session = inject(SessionManager);
}
