// src/app/services/todo.service.ts
import { Injectable } from '@angular/core';
import { BrowserProvider, Contract, JsonRpcProvider } from 'ethers';
import TodoAbi from '../../assets/contract/Todo-abi.json';
import TodoAddressJson from '../../assets/contract/Todo-address.json';

import { environment } from '../../environments/environment.development';

type Item = { id: bigint; title: string; completed: boolean };

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readProvider = new JsonRpcProvider('http://127.0.0.1:8545');
  private writeProvider?: BrowserProvider;
  private contractRead: Contract;
  private contractWrite?: Contract;

  constructor() {
    const address = (TodoAddressJson as any).address;
    this.contractRead = new Contract(address, TodoAbi as any, this.readProvider);
    if ((window as any).ethereum) {
      this.writeProvider = new BrowserProvider((window as any).ethereum);
    }
  }

  async connectWallet(): Promise<string | null> {
    if (!this.writeProvider) return null;
    const accounts = await this.writeProvider.send('eth_requestAccounts', []);
    const signer = await this.writeProvider.getSigner();
    const address = (TodoAddressJson as any).address;
    this.contractWrite = new Contract(address, TodoAbi as any, signer);
    return accounts?.[0] ?? null;
  }

  async list(): Promise<Item[]> {
    const items = await (this.contractRead as any)['list']();
    return items as Item[];
  }

  async get(id: bigint): Promise<Item> {
    return await (this.contractRead as any)['get'](id);
  }

  async create(title: string): Promise<bigint> {
    if (!this.contractWrite) throw new Error('Wallet not connected');
    const tx = await (this.contractWrite as any)['create'](title);
    const receipt = await tx.wait();
    // derive id from event
    const evt = receipt?.logs?.[0];
    // Fallback: fetch latest list and get max id
    const all = await this.list();
    return all.length ? all[all.length - 1].id : 1n;
  }

  async update(id: bigint, title: string, completed: boolean): Promise<void> {
    if (!this.contractWrite) throw new Error('Wallet not connected');
    const tx = await (this.contractWrite as any)['update'](id, title, completed);
    await tx.wait();
  }

  async remove(id: bigint): Promise<void> {
    if (!this.contractWrite) throw new Error('Wallet not connected');
    const tx = await (this.contractWrite as any)['remove'](id);
    await tx.wait();
  }
}
