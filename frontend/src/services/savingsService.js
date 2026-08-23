import api from './api';

export const savingsService = {
  async getSavingsSummary(monthStr) {
    return api.get('/savings/', { params: { month: monthStr } });
  },

  async getMonthlyFinance(monthStr) {
    return api.get('/savings/monthly-finance/', { params: { month: monthStr } });
  },

  async updateMonthlyFinance(data) {
    return api.post('/savings/monthly-finance/', data);
  },

  async getGoals() {
    return api.get('/savings/goals/');
  },

  async createGoal(data) {
    return api.post('/savings/goals/', data);
  },

  async updateGoal(id, data) {
    return api.put(`/savings/goals/${id}/`, data);
  },

  async deleteGoal(id) {
    return api.delete(`/savings/goals/${id}/`);
  },

  async calculateInvestment(data) {
    return api.post('/savings/investments/calculate/', data);
  },
};
