import { environment } from 'src/environments/environments';

export class DataManager {
  clone<T>(source: T): T {
    return JSON.parse(JSON.stringify(source));
  }

  replaceSourceItemWith<T>(source: any, data: T & Object): void {
    for (let [key, value] of Object.entries(data)) {
      try {
        source[key] = value;
      } catch (error) {
        environment.production ? console.log(error) : null;
      }
    }
  }
}
