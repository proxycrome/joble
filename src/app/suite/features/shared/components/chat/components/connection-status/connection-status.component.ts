import { Component, OnInit } from '@angular/core';
import { ChatConnectionStatus } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';

@Component({
  selector: 'app-connection-status',
  templateUrl: './connection-status.component.html',
  styleUrls: ['./connection-status.component.scss'],
})
export class ConnectionStatusComponent implements OnInit {
  status = ChatConnectionStatus.DISCONNECTED;

  constructor(private chatSocketService: ChatSocketService) {}

  ngOnInit(): void {
    this.chatSocketService.connectionStatus$.subscribe((status) => {
      this.status = status;
    });
  }

  get isReconnecting() {
    return this.status === ChatConnectionStatus.RECONNECTING;
  }
}
