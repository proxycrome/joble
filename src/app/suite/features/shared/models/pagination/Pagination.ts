import { BehaviorSubject } from 'rxjs';

export class Pagination {
  private pageChange$ = new BehaviorSubject<number>(this.page);

  constructor(
    private _page: number,
    public pageSize: number,
    public totalCount: number
  ) {}

  get startIndex() {
    return (this._page - 1) * this.pageSize;
  }

  get endIndex() {
    return this._page * this.pageSize;
  }

  get totalPage() {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  get page() {
    return this._page;
  }

  private set page(value: number) {
    this._page = value;
    this.pageChange$.next(value);
  }

  get pageChange() {
    return this.pageChange$.asObservable();
  }

  get hasMore() {
    return this.page < this.totalPage;
  }

  nextPage() {
    let page = this._page + 1;
    if (page > this.totalPage) page = this.totalPage;
    this.page = page;
  }

  previousPage() {
    let page = this._page - 1;
    if (page <= 0) page = 1;
    this.page = page;
  }

  gotoPage(page: number) {
    if (page > this.totalPage) return;
    this.page = page;
  }
}
