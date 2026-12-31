import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

interface RequirementProposalTile {
  title: string;
  route?: string;
}

@Component({
  selector: 'app-requirement-proposals',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './requirement-proposals.component.html',
  styleUrls: ['./requirement-proposals.component.scss']
})
export class RequirementProposalsComponent {
  tiles: RequirementProposalTile[] = [
    { title: 'My Openings', route: '/requirement' },
    { title: 'Partner Collaboration', route: '/partner-collaboration' },
    { title: 'Incoming Proposals' }
  ];

  constructor(private router: Router) {}

  navigate(tile: RequirementProposalTile): void {
    if (tile.route) {
      this.router.navigate([tile.route]);
    }
  }
}
