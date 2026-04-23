import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InventoryItem, ItemCategory, StockStatus } from '../models/inventory';
import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-tab2',
  templateUrl: './tab2.page.html',
  styleUrls: ['./tab2.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class Tab2Page implements OnInit {
  itemForm!: FormGroup;
  categories = Object.values(ItemCategory);
  stockStatuses = Object.values(StockStatus);
  allItems: InventoryItem[] = [];
  featuredItems: InventoryItem[] = [];
  isLoading: boolean = false;

  private fb = inject(FormBuilder);
  private inventoryService = inject(InventoryService);
  private alertController = inject(AlertController);

  ngOnInit() {
    this.initForm();
    this.isLoading = true;
    this.inventoryService.items$.subscribe(data => {
      this.allItems = data;
      this.featuredItems = data.filter(item => item.featured_item === 1);
      this.isLoading = false;
    });
    this.inventoryService.getAllItems().subscribe();
  }

  // ✅ 强化严格验证（核心修复）
  initForm() {
    this.itemForm = this.fb.group({
      // 商品名称：必填+最小2位+禁止纯数字
      item_name: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern(/^(?!\d+$).*/)
      ]],
      category: ['', [Validators.required]], // 分类必选
      quantity: ['', [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^[1-9]\d*$/)
      ]], // 数量≥1正整数
      price: ['', [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^[1-9]\d*$/)
      ]], // 价格≥1正整数
      supplier_name: ['', [
        Validators.required,
        Validators.minLength(2)
      ]], // 供应商必填≥2位
      stock_status: ['', [Validators.required]], // 库存状态必选
      featured_item: [0],
      special_note: ['']
    });
  }

  async onSubmit() {
    if (this.itemForm.invalid) {
      await this.showAlert('Invalid Input', 'Please fill all fields correctly:\n- Name ≥2 chars (not only numbers)\n- Quantity & Price ≥1\n- All required fields must be filled');
      return;
    }

    // 校验名称是否重复（作业要求：item name唯一）
    const exist = this.allItems.some(i =>
      i.item_name.toLowerCase() === this.itemForm.value.item_name.toLowerCase()
    );
    if (exist) {
      await this.showAlert('Duplicate', 'Item name already exists!');
      return;
    }

    this.inventoryService.addItem(this.itemForm.value).subscribe({
      next: () => {
        this.showAlert('Success', 'Item added successfully!');
        this.itemForm.reset({ featured_item: 0 });
      },
      error: () => this.showAlert('Error', 'Failed to add item')
    });
  }

  async showHelp() {
    const alert = await this.alertController.create({
      header: 'Add Item Help',
      message: '1. Fill all required fields\n2. Name ≥2 chars (not numbers only)\n3. Quantity & Price must be positive\n4. Featured items show below',
      buttons: ['OK']
    });
    await alert.present();
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  getStatusClass(status: string): string {
    const s = status.toLowerCase();
    if (s.includes('in')) return 'status-in';
    if (s.includes('low')) return 'status-low';
    if (s.includes('out')) return 'status-out';
    return '';
  }
}
