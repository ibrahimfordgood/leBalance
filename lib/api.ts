import type { Transaction, TransactionType, Category, TransactionFilters } from '@/lib/lebalance/types';

const API_BASE = '/api';

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Transactions
  async getTransactions(filters?: TransactionFilters, limit?: number): Promise<Transaction[]> {
    const params = new URLSearchParams();
    
    if (filters) {
      if (filters.type) params.append('type', filters.type);
      if (filters.category) params.append('category', filters.category);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom.toString());
      if (filters.dateTo) params.append('dateTo', filters.dateTo.toString());
      if (filters.searchQuery) params.append('searchQuery', filters.searchQuery);
    }
    
    if (limit) params.append('limit', limit.toString());

    const endpoint = `/transactions${params.toString() ? `?${params.toString()}` : ''}`;
    return this.request<Transaction[]>(endpoint);
  }

  async createTransaction(
    type: TransactionType,
    amount: number,
    category: Category,
    note?: string,
    timestamp?: number
  ): Promise<Transaction> {
    return this.request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify({
        type,
        amount,
        category,
        note,
        timestamp,
      }),
    });
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction> {
    return this.request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.request(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();
