import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  buildNewNavigationLandingRoute,
  getNewNavigationFeature,
  getNewNavigationMain,
  getNewNavigationSubmenu,
  NewNavigationFeature,
  NewNavigationItem
} from '../../data/new-navigation-config';

@Component({
  selector: 'app-new-navigation-feature',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  templateUrl: './new-navigation-feature.component.html',
  styleUrls: ['./new-navigation-feature.component.scss']
})
export class NewNavigationFeatureComponent implements OnDestroy {
  main?: NewNavigationItem;
  submenu?: NewNavigationItem;
  feature?: NewNavigationFeature;
  landingRoute = '/home';
  notFound = false;
  private routeSubscription: Subscription;

  constructor(private route: ActivatedRoute) {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const mainKey = params.get('main') ?? '';
      const submenuKey = params.get('submenu') ?? '';
      const featureKey = params.get('feature') ?? '';
      this.main = getNewNavigationMain(mainKey);
      this.submenu = getNewNavigationSubmenu(mainKey, submenuKey);
      this.feature = getNewNavigationFeature(mainKey, submenuKey, featureKey);
      this.landingRoute = buildNewNavigationLandingRoute(mainKey, submenuKey);
      this.notFound = !this.main || !this.submenu || !this.feature;
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
