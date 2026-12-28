import { planKey } from '@/helpers/plan-key.helper';
import { bestPlan } from '../fixtures/plans.fixture';

describe('what tells a plan from the others', () => {
  it('Given a plan, When it is told from the others, Then it is by its places, the bed first', () => {
    expect(planKey(bestPlan())).toBe('flat.trattoria.quartet');
    expect(planKey(bestPlan({ sections: ['eat'] }))).toBe('.trattoria');
  });
});
