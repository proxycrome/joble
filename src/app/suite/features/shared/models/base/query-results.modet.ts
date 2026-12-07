export class QueryResultsModel {
  // fields
  items: any[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;

  constructor(
    items: any[] = [],
    totalCount: number = 0,
    pageNumber: number = 1,
    pageSize: number = 10
  ) {
    this.items = items;
    this.totalCount = totalCount;
    this.pageNumber = pageNumber;
    this.pageSize = pageSize;
  }
}

export interface QueryResponse<T> {
  Data: T;
  DevResponseMessage: any;
  ErrorCode: any;
  ResponseCode: string;
  ResponseMessage: string;
  StackTrace: any;
  user: any;
}

export interface QueryPaginatedResponse<T> {
  Data: {
    Items: T[];
    Pagination: QueryPaginationResponse;
  };
  DevResponseMessage: any;
  ErrorCode: any;
  ResponseCode: string;
  ResponseMessage: string;
  StackTrace: any;
  user: any;
}

export interface QueryPaginationResponse {
  CurrentPage: number;
  HasNext: boolean;
  HasPrevious: boolean;
  PageSize: number;
  TotalCount: number;
  TotalPages: number;
}
