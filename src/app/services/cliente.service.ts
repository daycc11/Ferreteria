import { Injectable } from '@angular/core';
import { Cliente } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly STORAGE_KEY = 'clientes';

  listarClientes(): Cliente[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  obtenerPorId(id: number): Cliente | undefined {
    return this.listarClientes().find(c => c.idCliente === id);
  }

  registrarCliente(cliente: Omit<Cliente, 'idCliente'>): Cliente {
    const lista = this.listarClientes();
    const nuevoId = lista.length > 0 ? Math.max(...lista.map(c => c.idCliente)) + 1 : 1;
    const nuevo: Cliente = { ...cliente, idCliente: nuevoId };
    lista.push(nuevo);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
    return nuevo;
  }

  actualizar(cliente: Cliente): void {
    const lista = this.listarClientes().map(c =>
      c.idCliente === cliente.idCliente ? cliente : c
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }

  eliminar(id: number): void {
    const lista = this.listarClientes().filter(c => c.idCliente !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
  }

  buscarPorDni(dni: string): Cliente | undefined {
    return this.listarClientes().find(c => c.dni === dni);
  }
}
