import { Component, inject } from '@angular/core';
import { AccountPassword } from '../../components/account/account-password/account-password';
import { AccountProfile } from '../../components/account/account-profile/account-profile';
import { Hero } from '../../components/ui/hero/hero';
import { SessionManager } from '../../managers/session.manager';

@Component({
  selector: 'app-account',
  imports: [Hero, AccountProfile, AccountPassword],
  templateUrl: './account.html',
})
export class Account {
  protected readonly session = inject(SessionManager);
}
