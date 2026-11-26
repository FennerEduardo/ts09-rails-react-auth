import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CommandName, CommandResult, createAutenticacionJwtYCreacionDePedidosEnRails7ApiClient, AutenticacionJwtYCreacionDePedidosEnRails7ApiClient, AutenticacionJwtYCreacionDePedidosEnRails7ApiItem, Page } from '../api/autenticacion-jwt-y-creacion-de-pedidos-en-rails7-api-client';

export interface AutenticacionJwtYCreacionDePedidosEnRails7ApiState {
  events: CommandResult[];
  items: AutenticacionJwtYCreacionDePedidosEnRails7ApiItem[];
  total: number;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: AutenticacionJwtYCreacionDePedidosEnRails7ApiState = { events: [], items: [], total: 0, status: 'idle', error: null };

/** Reads the tenant's Autenticación JWT y Creación de Pedidos en Rails 7 API aggregates (the List query). */
export const loadAutenticacionJwtYCreacionDePedidosEnRails7ApiItems = createAsyncThunk<Page<AutenticacionJwtYCreacionDePedidosEnRails7ApiItem>, Record<string, string> | undefined, { extra: { clients: { autenticacionJwtYCreacionDePedidosEnRails7Api: AutenticacionJwtYCreacionDePedidosEnRails7ApiClient } } }>(
  'autenticacionJwtYCreacionDePedidosEnRails7Api/load',
  (filters, { extra }) => extra.clients.autenticacionJwtYCreacionDePedidosEnRails7Api.list(filters ?? {})
);

export interface ExecuteArgs {
  id: string;
  command: CommandName;
  payload?: Record<string, unknown>;
}

export const executeCommand = createAsyncThunk<CommandResult, ExecuteArgs, { extra: { clients: { autenticacionJwtYCreacionDePedidosEnRails7Api: AutenticacionJwtYCreacionDePedidosEnRails7ApiClient } } }>(
  'autenticacionJwtYCreacionDePedidosEnRails7Api/execute',
  ({ id, command, payload }, { extra }) => extra.clients.autenticacionJwtYCreacionDePedidosEnRails7Api.execute(id, command, payload, { idempotencyKey: crypto.randomUUID() })
);

const autenticacionJwtYCreacionDePedidosEnRails7ApiSlice = createSlice({
  name: 'autenticacionJwtYCreacionDePedidosEnRails7Api',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(executeCommand.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(executeCommand.fulfilled, (state, action) => {
        state.status = 'idle';
        state.events.push(action.payload);
      })
      .addCase(executeCommand.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Request failed';
      })
      .addCase(loadAutenticacionJwtYCreacionDePedidosEnRails7ApiItems.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(loadAutenticacionJwtYCreacionDePedidosEnRails7ApiItems.rejected, (state, action) => {
        state.error = action.error.message ?? 'Request failed';
      });
  }
});

export const autenticacionJwtYCreacionDePedidosEnRails7ApiReducer = autenticacionJwtYCreacionDePedidosEnRails7ApiSlice.reducer;
export const defaultClient = () => createAutenticacionJwtYCreacionDePedidosEnRails7ApiClient({ baseUrl: import.meta.env.VITE_API_URL ?? '' });
