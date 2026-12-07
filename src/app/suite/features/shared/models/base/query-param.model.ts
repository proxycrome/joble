export class QueryParamsModel {
  // fields
  filter?: any;
  sortOrder?: string; // asc || desc
  sortField?: string;

  pageNumber: number;
  pageSize: number;
  search?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  recent?: boolean;
  oldest?: boolean;
  alphabeticalOrder?: boolean;
  statusParam?: string;
  app?: string;
  meMode?: boolean;
  strictStartDate?: boolean;

  // constructor overrides
  constructor(
    filter = null,
    sortOrder = 'asc',
    sortField = '',
    pageNumber = 0,
    search = '',
    pageSize = 10,
    startDate = new Date(),
    endDate = new Date(),
    recent: false,
    oldest: false,
    alphabeticalOrder: false,
    statusParam: '',
    app: '',
    meMode: false,
    strictStartDate: false,  
  ) {
      
    this.app = app;
    this.filter = filter;
    this.sortOrder = sortOrder;
    this.sortField = sortField;

    this.pageNumber = pageNumber;
    this.pageSize = pageSize;
    this.search = search;
    this.startDate = startDate;
    this.endDate = endDate;
    this.recent = recent;
    this.oldest = oldest;
    this.alphabeticalOrder = alphabeticalOrder;
    this.statusParam = statusParam;
    this.meMode = meMode;
    this.strictStartDate = strictStartDate;
  }
}
