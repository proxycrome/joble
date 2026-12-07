export enum MemoryStorageStrategy {
  Tail,
  Head,
}

/**
 * MemoryStorage - Stores limited data in memory
 * @param {number} maxStorage The maximum amount of data to store in memory
 * @param {MemoryStorageStrategy} strategy The strategy to use for managing the data
 */
export class MemoryStorage<T> {
  private DB: T[] = [];

  constructor(
    public MAX_STORAGE_SIZE = 100,
    public strategy = MemoryStorageStrategy.Tail
  ) {}

  private manageStorageCapacity(items: T[]): void {
    // debugger;
    let itemsSize = items.length;
    let newStorageSize = this.size + itemsSize;
    if (newStorageSize > this.MAX_STORAGE_SIZE) {
      if (this.size >= itemsSize) {
        let removeFrom = this.MAX_STORAGE_SIZE - itemsSize;
        switch (this.strategy) {
          case MemoryStorageStrategy.Head:
            this.DB.splice(removeFrom);
            break;
          case MemoryStorageStrategy.Tail:
            this.DB.splice(0, itemsSize);
            break;
        }
      } else {
        this.DB = [];
        items.splice(this.MAX_STORAGE_SIZE);
      }
    }
  }

  /**
   * insert - Add data into the memory storage
   * @param {T} items - The items to be stored
   * @returns {T} All items in the storage
   */
  public insert(items: T[]): T[] {
    this.manageStorageCapacity(items);
    switch (this.strategy) {
      case MemoryStorageStrategy.Head:
        this.DB = [...items, ...this.DB];
        break;
      case MemoryStorageStrategy.Tail:
        this.DB = [...this.DB, ...items];
        break;
    }
    return this.DB;
  }

  public get size() {
    return this.DB.length;
  }
}
