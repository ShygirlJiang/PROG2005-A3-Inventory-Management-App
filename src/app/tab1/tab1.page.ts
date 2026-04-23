import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { InventoryItem } from '../models/inventory';
import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-tab1',
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class Tab1Page implements OnInit {
  allItems: InventoryItem[] = [];
  filteredItems: InventoryItem[] = [];
  searchKeyword = '';

  private inventoryService = inject(InventoryService);
  private alertController = inject(AlertController);

  ngOnInit() {
    // 监听全局共享数据，自动同步
    this.inventoryService.items$.subscribe(data => {
      this.allItems = data;
      this.filteredItems = [...data];
    });
    this.inventoryService.getAllItems().subscribe();
  }

  onSearch() {
    if (!this.searchKeyword.trim()) {
      this.filteredItems = [...this.allItems];
      return;
    }
    this.filteredItems = this.allItems.filter(item =>
      item.item_name.toLowerCase().includes(this.searchKeyword.toLowerCase())
    );
  }

  async showHelp() {
    const alert = await this.alertController.create({
      header: 'Inventory List Help',
      message: '1. Search items by name<br>2. Pull down to refresh data<br>3. Color badges show stock status',
      buttons: ['OK']
    });
    await alert.present();
  }

  doRefresh(event: any) {
    this.inventoryService.getAllItems().subscribe(() => {
      event.target.complete();
    });
  }

  getStatusClass(status: string): string {
    const s = status.toLowerCase();
    if (s.includes('in')) return 'status-in';
    if (s.includes('low')) return 'status-low';
    if (s.includes('out')) return 'status-out';
    return '';
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
