import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import {
  buildNewNavigationLandingRoute,
  NEW_NAVIGATION_MENU,
  NewNavigationItem
} from '../../data/new-navigation-config';

@Component({
  selector: 'app-new-navigation-menu',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './new-navigation-menu.component.html',
  styleUrls: ['./new-navigation-menu.component.scss']
})
export class NewNavigationMenuComponent implements OnDestroy {
  readonly mainItems = NEW_NAVIGATION_MENU;
  isOpen = false;
  activeMainKey = '';
  activeSubmenuKey = '';
  activePath: NewNavigationItem[] = [];
  private closeTimeout?: ReturnType<typeof setTimeout>;
  private routerSubscription: Subscription;

  constructor(private router: Router) {
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.close());
  }

  ngOnDestroy(): void {
    this.routerSubscription.unsubscribe();
    this.clearCloseTimeout();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  toggle(): void {
    if (this.isOpen) {
      this.close();
      return;
    }

    this.isOpen = true;
    this.activeMainKey = this.mainItems[0]?.key ?? '';
    this.activeSubmenuKey = '';
    this.activePath = this.mainItems[0] ? [this.mainItems[0]] : [];
    this.clearCloseTimeout();
  }

  selectItem(item: NewNavigationItem, level: number): void {
    this.activePath = this.activePath.slice(0, level);
    this.activePath[level] = item;
    this.activeMainKey = this.activePath[0]?.key ?? '';
    this.activeSubmenuKey = this.activePath[1]?.key ?? '';
    this.clearCloseTimeout();
  }

  navigateToItem(item: NewNavigationItem, level: number): void {
    if (item.children?.length) {
      this.selectItem(item, level);
      return;
    }

    if (item.route) {
      void this.router.navigateByUrl(item.route);
      return;
    }

    if (this.activeMainKey) {
      void this.router.navigateByUrl(
        buildNewNavigationLandingRoute(this.activeMainKey, item.key)
      );
    }
  }

  cancelClose(): void {
    this.clearCloseTimeout();
  }

  scheduleClose(): void {
    this.clearCloseTimeout();
    this.closeTimeout = setTimeout(() => this.close(), 220);
  }

  close(): void {
    this.isOpen = false;
    this.activeMainKey = '';
    this.activeSubmenuKey = '';
    this.activePath = [];
    this.clearCloseTimeout();
  }

  get activeMain(): NewNavigationItem | undefined {
    return this.activePath[0];
  }

  get menuRows(): NewNavigationItem[][] {
    const rows: NewNavigationItem[][] = [this.mainItems];
    for (const item of this.activePath) {
      if (item.children?.length) {
        rows.push(item.children);
      } else {
        break;
      }
    }
    return rows;
  }

  isActive(item: NewNavigationItem, level: number): boolean {
    return this.activePath[level]?.key === item.key;
  }

  private clearCloseTimeout(): void {
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = undefined;
    }
  }
}
