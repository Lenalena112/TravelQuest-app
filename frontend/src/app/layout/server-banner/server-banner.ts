import { Component, inject } from '@angular/core';
import { ServerStatusService } from '../../core/services/server-status.service';

@Component({
  selector: 'app-server-banner',
  imports: [],
  templateUrl: './server-banner.html',
  styleUrl: './server-banner.css',
})
export class ServerBanner {
  private readonly serverStatus = inject(ServerStatusService);

  protected readonly available = this.serverStatus.available;
}
