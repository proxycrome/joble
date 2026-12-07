import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class FileuploadService {
  constructor(private http: HttpClient) {}
  uploadFile(form_data: any, API: string) {
    // const headers = new HttpHeaders({
    //   'Content-Type': 'multipart/form-data', // You might need to adjust the content type based on your API requirements
    // });
    return this.http.post<any>(API, form_data, {
      reportProgress: true,
      observe: "events",
    });
  }
}
