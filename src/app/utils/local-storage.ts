export const saveToLocal = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
}

export const getFromLocal = (key: string) => {
  let item: any = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
}
