import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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
  editForm!: FormGroup;
  categories = Object.values(ItemCategory);
  stockStatuses = Object.values(StockStatus);
  selectedItem: InventoryItem | null = null;
  isLoading = false;

  private fb = inject(FormBuilder);
  private inventoryService = inject(InventoryService);
  private alertController = inject(AlertController);

  constructor() { this.initForm(); }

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

  async loadItemByName() {
    const alert = await this.alertController.create({
      header: 'Search Item',
      inputs: [{ name: 'name', type: 'text', placeholder: 'Enter item name' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Search', handler: res => res.name && this.fetchItem(res.name) }
      ]
    });
    await alert.present();
  }

  fetchItem(name: string) {
    this.isLoading = true;
    this.inventoryService.getItemByName(name).pipe(
      catchError(err => {
        this.showAlert('Error', 'Item not found');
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

  updateItem() {
    if (this.editForm.invalid || !this.selectedItem) {
      this.showAlert('Invalid Input', 'Please fill all required fields');
      return;
    }
    this.inventoryService.updateItem(this.selectedItem.item_name, this.editForm.value).pipe(
      catchError(err => of(null))
    ).subscribe(res => {
      if (res) this.showAlert('Success', 'Item updated successfully!');
      else this.showAlert('Error', 'Update failed');
    });
  }

  async deleteItem() {
    if (!this.selectedItem) {
      this.showAlert('Notice', 'Please load an item first');
      return;
    }
    if (this.selectedItem.item_name.toLowerCase() === 'laptop') {
      this.showAlert('Forbidden', 'Cannot delete "Laptop" item');
      return;
    }

    const confirm = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Delete ${this.selectedItem.item_name}?`,
      buttons: [{ text: 'Cancel' }, { text: 'Delete', handler: () => this.doDelete() }]
    });
    await confirm.present();
  }

  doDelete() {
    this.inventoryService.deleteItem(this.selectedItem!.item_name).pipe(
      catchError(err => of(null))
    ).subscribe(res => {
      if (res) {
        this.showAlert('Success', 'Item deleted!');
        this.editForm.reset();
        this.selectedItem = null;
      } else this.showAlert('Error', 'Delete failed');
    });
  }

  async showHelp() {
    const alert = await this.alertController.create({
      header: 'Edit / Delete Help',
      message: '1. Search item by name\n2. Edit and save changes\n3. Laptop cannot be deleted',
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
