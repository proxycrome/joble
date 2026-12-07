import { Injectable } from '@angular/core';
import { Socket } from 'ngx-socket-io';
import { environment } from 'src/environments/environments';
const token = localStorage.getItem('token') || '';
const tenantUserStr = localStorage.getItem('tenantUser');

@Injectable()
export class ChatBotSocket extends Socket {
  constructor() {
    super({
      url: environment.AI_BASE,
      options: {
        path: '/api/britney/',
        transports: ['websocket'],
        query: { introduction_enabled: '0', streaming_enabled: '0' },
        protocols: [
          'Bearer',
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlLnRoZWNsYSsxQHphcnR0ZWNoLmNvbSIsImp0aSI6ImRhMDYzOGZkLTU1YmMtNGIzMi04OTNiLTc5Y2YxODJlZTljMiIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL25hbWVpZGVudGlmaWVyIjoiZDEyNzVjNWQtZjI2OS00MWI5LThlM2UtYzUzYjk4YTZlZjk1IiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbG9jYWxpdHkiOiJIUSIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL2VtYWlsYWRkcmVzcyI6InN0cmluZ0BnaW4uY29tIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZSI6InN0cmluZyBzdHJpbmciLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3ByaW1hcnlzaWQiOiI2YWU0NTliNS05ZDdmLTQzOTItNDMxZC0wOGRiZjdlNDQ0M2QiLCJleHAiOjE3NzQ3MDI1NjksImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODc1My8iLCJhdWQiOiJodHRwOi8vMTI3LjAuMC4xOjg3NTMvIn0.CKyaCZvzU58xkpwWzKmCRFBOga9CQRcpLwnUNP3QDXY',
        ],
        // auth: (connect: (data: any) => void) => {
        //   let authorization = token;
        //   if (tenantUserStr && !token) {
        //     authorization = JSON.parse(tenantUserStr).AccessToken;
        //     localStorage.setItem('token', authorization);
        //   }
        //   connect({
        //     Authorization:
        //       'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlLnRoZWNsYSsxQHphcnR0ZWNoLmNvbSIsImp0aSI6ImRhMDYzOGZkLTU1YmMtNGIzMi04OTNiLTc5Y2YxODJlZTljMiIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL25hbWVpZGVudGlmaWVyIjoiZDEyNzVjNWQtZjI2OS00MWI5LThlM2UtYzUzYjk4YTZlZjk1IiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbG9jYWxpdHkiOiJIUSIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL2VtYWlsYWRkcmVzcyI6InN0cmluZ0BnaW4uY29tIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZSI6InN0cmluZyBzdHJpbmciLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3ByaW1hcnlzaWQiOiI2YWU0NTliNS05ZDdmLTQzOTItNDMxZC0wOGRiZjdlNDQ0M2QiLCJleHAiOjE3NzQ3MDI1NjksImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODc1My8iLCJhdWQiOiJodHRwOi8vMTI3LjAuMC4xOjg3NTMvIn0.CKyaCZvzU58xkpwWzKmCRFBOga9CQRcpLwnUNP3QDXY',
        //   });
        // },
      },
    });
  }
}
