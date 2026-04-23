import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { InventoryItem } from '../models/inventory';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private apiUrl = 'https://prog2005.it.scu.edu.au/ArtGalley';
  private http = inject(HttpClient);

  // ✅ 全局共享的商品列表（Tab1/Tab2共用这一份，永远同步）
  private itemsSubject = new BehaviorSubject<InventoryItem[]>([]);
  public items$ = this.itemsSubject.asObservable();

  // 获取所有商品（并更新全局共享数据）
  getAllItems(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(this.apiUrl).pipe(
      tap(data => this.itemsSubject.next(data))
    );
  }

  // 按名称查询
  getItemByName(name: string): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.apiUrl}/${name}`);
  }

  // 新增商品（新增后自动刷新全局数据）
  addItem(item: Partial<InventoryItem>): Observable<any> {
    return this.http.post(this.apiUrl, item).pipe(
      tap(() => this.getAllItems().subscribe())
    );
  }

  // 更新商品
  updateItem(name: string, item: Partial<InventoryItem>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${name}`, item).pipe(
      tap(() => this.getAllItems().subscribe())
    );
  }

  // 删除商品
  deleteItem(name: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${name}`).pipe(
      tap(() => this.getAllItems().subscribe())
    );
  }
}
