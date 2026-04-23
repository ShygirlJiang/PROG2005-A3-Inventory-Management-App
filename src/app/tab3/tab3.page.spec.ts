// src/app/tab3/tab3.page.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { InventoryItem, ItemCategory, StockStatus } from '../models/inventory';
import { InventoryService } from '../services/inventory.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-tab3',
  templateUrl: './tab3.page.html',
  styleUrls: ['./tab3.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class Tab3Page {
  // 编辑表单
  editForm!: FormGroup;
  categories = Object.values(ItemCategory);
  stockStatuses = Object.values(StockStatus);
  selectedItem: InventoryItem | null = null;
  isLoading = false;

  // 注入
  private fb = inject(FormBuilder);
  private inventoryService = inject(InventoryService);
  private alertController = inject(AlertController);

  constructor() {
    this.initForm();
  }

  // 初始化表单
  initForm() {
    this.editForm = this.fb.group({
      item_name: ['', [Validators.required]],
      category: ['', [Validators.required]],
      quantity: ['', [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]],
      price: ['', [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]],
      supplier_name: ['', [Validators.required]],
      stock_status: ['', [Validators.required]],
      featured_item: [0],
      special_note: ['']
    });
  }

  // 按名称查询商品（加载到表单）
  async loadItemByName() {
    const alert = await this.alertController.create({
      header: 'Search Item',
      inputs: [{ name: 'name', type: 'text', placeholder: 'Enter item name' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Search',
          handler: (res) => {
            if (res.name) this.fetchItem(res.name);
          }
        }
      ]
    });
    await alert.present();
  }

  // 请求API获取商品
  fetchItem(name: string) {
    this.isLoading = true;
    this.inventoryService.getItemByName(name).pipe(
      catchError(err => {
        this.showAlert('Error', 'Item not found or request failed');
        return of(null);
      })
    ).subscribe(item => {
      if (item) {
        this.selectedItem = item;
        this.editForm.patchValue(item);
      }
      this.isLoading = false;
    });
  }

  // 更新商品（PUT）
  updateItem() {
    if (this.editForm.invalid || !this.selectedItem) {
      this.showAlert('Invalid Input', 'Please fill all required fields');
      return;
    }
    const updatedData = this.editForm.value;
    this.inventoryService.updateItem(this.selectedItem.item_name, updatedData).pipe(
      catchError(err => of(null))
    ).subscribe(res => {
      if (res) this.showAlert('Success', 'Item updated successfully!');
      else this.showAlert('Error', 'Update failed');
    });
  }

  // 删除商品（DELETE，禁止删除Laptop）
  async deleteItem() {
    if (!this.selectedItem) {
      this.showAlert('Notice', 'Please load an item first');
      return;
    }
    // 作业要求：Laptop禁止删除
    if (this.selectedItem.item_name.toLowerCase() === 'laptop') {
      this.showAlert('Forbidden', 'Cannot delete "Laptop" item');
      return;
    }

    const confirm = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete ${this.selectedItem.item_name}?`,
      buttons: [{ text: 'Cancel' }, { text: 'Delete', handler: () => this.doDelete() }]
    });
    await confirm.present();
  }

  // 执行删除
  doDelete() {
    this.inventoryService.deleteItem(this.selectedItem!.item_name).pipe(
      catchError(err => of(null))
    ).subscribe(res => {
      if (res) {
        this.showAlert('Success', 'Item deleted successfully!');
        this.editForm.reset();
        this.selectedItem = null;
      } else this.showAlert('Error', 'Delete failed');
    });
  }

  // 帮助按钮（作业强制）
  async showHelp() {
    const alert = await this.alertController.create({
      header: 'Edit & Delete Help',
      message: '1. Search item by name to load data<br>2. Edit fields and save changes<br>3. "Laptop" cannot be deleted<br>4. All operations sync with server',
      buttons: ['OK']
    });
    await alert.present();
  }

  // 通用弹窗
  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  // 库存状态样式
  getStatusClass(status: string): string {
    const s = status.toLowerCase();
    if (s.includes('in')) return 'status-in';
    if (s.includes('low')) return 'status-low';
    if (s.includes('out')) return 'status-out';
    return '';
  }
}
