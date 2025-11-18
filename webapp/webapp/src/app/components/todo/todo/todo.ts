// src/app/components/todo/todo.component.ts
import { Component, OnInit } from '@angular/core';
import { TodoService } from '../../../services/todo';

type ViewItem = { id: bigint; title: string; completed: boolean };
@Component({
  selector: 'app-todo',
  templateUrl: 'todo.html',
  styleUrls: ['todo.scss'],
  providers: [TodoService],
})
export class TodoComponent implements OnInit {
  items: ViewItem[] = [];
  newTitle = '';
  account: string | null = null;
  loading = false;
  error: string | null = null;

  constructor(private todo: TodoService) {}

  async ngOnInit() {
    await this.refresh();
  }

  async connect() {
    this.error = null;
    this.account = await this.todo.connectWallet();
    if (!this.account) this.error = 'Please install and unlock MetaMask.';
  }

  async refresh() {
    this.loading = true;
    try {
      this.items = await this.todo.list();
    } catch (e: any) {
      this.error = e?.message ?? 'Failed to load';
    } finally {
      this.loading = false;
    }
  }

  async add() {
    if (!this.newTitle.trim()) return;
    this.loading = true;
    this.error = null;
    try {
      await this.todo.create(this.newTitle.trim());
      this.newTitle = '';
      await this.refresh();
    } catch (e: any) {
      this.error = e?.message ?? 'Failed to create';
    } finally {
      this.loading = false;
    }
  }

  async toggle(item: ViewItem) {
    this.loading = true;
    try {
      await this.todo.update(item.id, item.title, !item.completed);
      await this.refresh();
    } catch (e: any) {
      this.error = e?.message ?? 'Failed to update';
    } finally {
      this.loading = false;
    }
  }

  async save(item: ViewItem) {
    this.loading = true;
    try {
      await this.todo.update(item.id, item.title, item.completed);
      await this.refresh();
    } catch (e: any) {
      this.error = e?.message ?? 'Failed to update';
    } finally {
      this.loading = false;
    }
  }

  async remove(item: ViewItem) {
    this.loading = true;
    try {
      await this.todo.remove(item.id);
      await this.refresh();
    } catch (e: any) {
      this.error = e?.message ?? 'Failed to delete';
    } finally {
      this.loading = false;
    }
  }
}
