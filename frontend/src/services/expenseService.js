import api from './api';

export const expenseService = {
  async getDashboard() {
    return api.get('/dashboard/');
  },

  async getExpenses(params = {}) {
    return api.get('/expenses/', { params });
  },

  async getExpense(id) {
    return api.get(`/expenses/${id}/`);
  },

  async createExpense(data) {
    return api.post('/expenses/', data);
  },

  async updateExpense(id, data) {
    return api.put(`/expenses/${id}/`, data);
  },

  async deleteExpense(id) {
    return api.delete(`/expenses/${id}/`);
  },

  async getCategories() {
    return api.get('/expenses/categories/');
  },

  async getDailyExpenses(dateStr) {
    return api.get('/expenses/daily/', { params: { date: dateStr } });
  },

  async getWeeklyExpenses(dateStr) {
    return api.get('/expenses/weekly/', { params: { date: dateStr } });
  },

  async getMonthlyExpenses(monthStr) {
    return api.get('/expenses/monthly/', { params: { month: monthStr } });
  },
};
