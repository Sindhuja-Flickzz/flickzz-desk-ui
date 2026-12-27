import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  buildNewNavigationFeatureRoute,
  getNewNavigationMain,
  getNewNavigationSubmenu,
  NewNavigationFeature,
  NewNavigationItem
} from '../../data/new-navigation-config';

@Component({
  selector: 'app-new-navigation-landing',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  templateUrl: './new-navigation-landing.component.html',
  styleUrls: ['./new-navigation-landing.component.scss']
})
export class NewNavigationLandingComponent implements OnDestroy {
  main?: NewNavigationItem;
  submenu?: NewNavigationItem;
  features: NewNavigationFeature[] = [];
  notFound = false;
  private routeSubscription: Subscription;

  constructor(private route: ActivatedRoute) {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const mainKey = params.get('main') ?? '';
      const submenuKey = params.get('submenu') ?? '';
      this.main = getNewNavigationMain(mainKey);
      this.submenu = getNewNavigationSubmenu(mainKey, submenuKey);
      this.features = this.submenu?.features ?? [];
      this.notFound = !this.main || !this.submenu;
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }

  featureRoute(feature: NewNavigationFeature): string {
    if (feature.route) {
      return feature.route;
    }

    return buildNewNavigationFeatureRoute(
      this.main?.key ?? '',
      this.submenu?.key ?? '',
      feature.key
    );
  }
}
