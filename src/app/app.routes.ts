import { Routes } from '@angular/router';
import { BuscarComponent } from './components/buscar/buscar.component';
import { CartonComponent } from './components/carton/carton.component';
import { HomeComponent } from './pages/home/home.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { JuegoComponent } from './pages/juego/juego.component';
import { GroupsComponent } from './pages/groups/groups.component';
import { RaffleComponent } from './pages/raffle/raffle.component';
import { AccountComponent } from './pages/account/account.component';
import { LoginComponent } from './pages/log-in/login.component';
import { LogOutComponent } from './pages/log-out/log-out.component';
import { SignUpComponent } from './pages/sign-up/sign-up.component';
import { PoliciesComponent } from './components/policies/policies.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { CallbackComponent } from './pages/callback/callback.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { EmailConfirmationComponent } from './components/email-confirmation/email-confirmation.component';
import { UsersComponent } from './pages/users/users.component';
import { CartonesPosterGridComponent } from './components/cartones-poster-grid/cartones-poster-grid.component';
import { AdminWithdrawalsComponent } from './pages/admin-withdrawals/admin-withdrawals.component';
import { RulesComponent } from './components/rules/rules.component';
import { AdminDepositsComponent } from './components/admin-deposits/admin-deposits.component';
import { TermConditionsComponent } from './components/term-conditions/term-conditions.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { MessagesComponent } from './components/messages/messages.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  { path: 'home',              component: HomeComponent,              canActivate: [AuthGuard] },
  { path: 'cards',             component: CartonComponent,            canActivate: [AuthGuard] },
  { path: 'my-cards',          component: CartonComponent,            canActivate: [AuthGuard] },
  { path: 'groups',            component: GroupsComponent,            canActivate: [AuthGuard, AdminGuard] },
  { path: 'dashboard',         component: DashboardComponent,         canActivate: [AuthGuard] },
  { path: 'play',              component: JuegoComponent,             canActivate: [AuthGuard] },
  { path: 'juego',             component: JuegoComponent,             canActivate: [AuthGuard] },
  { path: 'search/:texto',     component: BuscarComponent },
  { path: 'raffle',            component: RaffleComponent,            canActivate: [AuthGuard, AdminGuard] },
  { path: 'account',           component: AccountComponent,           canActivate: [AuthGuard] },
  { path: 'admin/withdrawals', component: AdminWithdrawalsComponent,  canActivate: [AuthGuard, AdminGuard] },
  { path: 'admin/deposits',    component: AdminDepositsComponent,     canActivate: [AuthGuard, AdminGuard] },
  { path: 'log-in',            component: LoginComponent },
  { path: 'forgot-password',   component: ForgotPasswordComponent },
  { path: 'reset-password',    component: ResetPasswordComponent },
  { path: 'log-out',           component: LogOutComponent,            canActivate: [AuthGuard] },
  { path: 'sign-up',           component: SignUpComponent },
  { path: 'email-confirmation', component: EmailConfirmationComponent, canActivate: [AuthGuard] },
  { path: 'Policies',          component: PoliciesComponent },
  { path: 'profile',           component: ProfileComponent,           canActivate: [AuthGuard] },
  { path: 'poster-grid',       component: CartonesPosterGridComponent, canActivate: [AuthGuard] },
  { path: 'users',             component: UsersComponent,             canActivate: [AuthGuard, AdminGuard] },
  { path: 'terms-conditions',  component: TermConditionsComponent },
  { path: 'callback',          component: CallbackComponent },
  { path: 'rules',             component: RulesComponent },
  { path: 'messages',          component:MessagesComponent, canActivate: [AuthGuard] },
  { path: 'accept-terms', loadComponent: () => import('./components/term-conditions/term-conditions.component').then(m => m.TermConditionsComponent) },

  // ------- Eventos -------
  { path: 'events',        loadComponent: () => import('./components/event-list/event-list.component').then(m => m.EventListComponent) },
  { path: 'events/new',    loadComponent: () => import('./components/event-form/event-form.component').then(m => m.EventFormComponent), canActivate: [AuthGuard] },
  { path: 'events/:id',    loadComponent: () => import('./components/event-detail/event-detail.component').then(m => m.EventDetailComponent) },
  { path: 'events/:id/edit', loadComponent: () => import('./components/event-form/event-form.component').then(m => m.EventFormComponent), canActivate: [AuthGuard] },

  // ------- Invitaciones -------
  { path: 'invitations/:code', loadComponent: () => import('./components/invitation-accept/invitation-accept.component').then(m => m.InvitationAcceptComponent) },

  // ------- Mensajes (reemplaza el mock) -------

  { path: '**', redirectTo: 'dashboard' },
];