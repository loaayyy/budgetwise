import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatSidenav } from '@angular/material/sidenav';
import { Subscription, filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

/**
 * The layout of every page after login: dark sidebar on the left, top bar, page content.
 * On small screens the sidebar becomes a drawer opened with the ☰ button.
 */
@Component({
  selector: 'app-shell',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent implements OnInit, OnDestroy {
  @ViewChild(MatSidenav) sidenav?: MatSidenav;

  navItems = [
    { label: 'Dashboard', icon: 'dashboard', link: '/dashboard' },
    { label: 'Income', icon: 'payments', link: '/income' },
    { label: 'Expenses', icon: 'receipt_long', link: '/expenses' },
    { label: 'Budgets', icon: 'account_balance_wallet', link: '/budgets' },
    { label: 'Goals', icon: 'flag', link: '/goals' },
    { label: 'Reports', icon: 'bar_chart', link: '/reports' }
  ];

  isMobile = false;
  title = '';
  subtitle = '';
  today = new Date();
  private subs = new Subscription();

  constructor(
    public auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private breakpoints: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.subs.add(this.breakpoints.observe('(max-width: 959px)')
      .subscribe(result => this.isMobile = result.matches));

    this.updateTitle();
    this.subs.add(this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.updateTitle();
        if (this.isMobile) this.sidenav?.close();
      }));
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  /** The page title comes from the route data (see app-routing-module.ts). */
  private updateTitle(): void {
    let r = this.route;
    while (r.firstChild) r = r.firstChild;
    this.title = r.snapshot.data['title'] ?? '';
    this.subtitle = r.snapshot.data['subtitle'] ?? '';
  }

  initials(name: string): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
  }

  logout(): void {
    this.auth.logout();
  }
}
