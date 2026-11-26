import { describe, expect, it, vi } from 'vitest';
import { createAppStore } from './store';
import { executeCommand, loadAutenticacionJwtYCreacionDePedidosEnRails7ApiItems } from './autenticacionJwtYCreacionDePedidosEnRails7ApiSlice';
import type { AutenticacionJwtYCreacionDePedidosEnRails7ApiClient } from '../api/autenticacion-jwt-y-creacion-de-pedidos-en-rails7-api-client';

describe('autenticacionJwtYCreacionDePedidosEnRails7Api slice', () => {
  it('records the event returned by the backend', async () => {
    const result = { type: 'ProcessAutenticacionJwtYCreacionDePedidosEnRails7ApiCompleted', aggregateId: 'agg-1', version: 1 };
    const client = { execute: vi.fn().mockResolvedValue(result) } as unknown as AutenticacionJwtYCreacionDePedidosEnRails7ApiClient;
    const store = createAppStore({ autenticacionJwtYCreacionDePedidosEnRails7Api: client });

    await store.dispatch(executeCommand({ id: 'agg-1', command: 'process_autenticacion_jwt_y_creacion_de_pedidos_en_rails7_api' }));

    expect(store.getState().autenticacionJwtYCreacionDePedidosEnRails7Api).toEqual({ events: [result], items: [], total: 0, status: 'idle', error: null });
  });

  it('loads the items the API reads', async () => {
    const client = { list: vi.fn().mockResolvedValue({ items: [{ id: 'agg-1', state: 'PENDING', version: 1 }], page: 1, size: 20, total: 1 }) } as unknown as AutenticacionJwtYCreacionDePedidosEnRails7ApiClient;
    const store = createAppStore({ autenticacionJwtYCreacionDePedidosEnRails7Api: client });

    await store.dispatch(loadAutenticacionJwtYCreacionDePedidosEnRails7ApiItems());

    expect(store.getState().autenticacionJwtYCreacionDePedidosEnRails7Api.items.map(i => i.id)).toEqual(['agg-1']);
    expect(store.getState().autenticacionJwtYCreacionDePedidosEnRails7Api.total).toBe(1);
  });

  it('keeps the error message when the command fails', async () => {
    const client = { execute: vi.fn().mockRejectedValue(new Error('Command id is required')) } as unknown as AutenticacionJwtYCreacionDePedidosEnRails7ApiClient;
    const store = createAppStore({ autenticacionJwtYCreacionDePedidosEnRails7Api: client });

    await store.dispatch(executeCommand({ id: 'agg-1', command: 'process_autenticacion_jwt_y_creacion_de_pedidos_en_rails7_api' }));

    expect(store.getState().autenticacionJwtYCreacionDePedidosEnRails7Api.status).toBe('failed');
    expect(store.getState().autenticacionJwtYCreacionDePedidosEnRails7Api.error).toBe('Command id is required');
  });
});
