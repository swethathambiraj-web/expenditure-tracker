import api from './api';

export const mitigationService = {
  async getMitigationAnalysis(monthStr) {
    return api.get('/mitigation/', { params: { month: monthStr } });
  },
};
