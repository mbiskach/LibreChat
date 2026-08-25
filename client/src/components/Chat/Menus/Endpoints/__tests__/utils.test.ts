import type { useLocalize } from '~/hooks';
import type { Endpoint } from '~/common';
import { filterItems, getDisplayValue } from '../utils';

const agentsEndpoint: Endpoint = {
  value: 'agents',
  label: 'My Agents',
  hasModels: true,
  icon: null,
  showMarketplace: true,
  searchAliases: ['agent marketplace', 'marketplace'],
};

const disabledAgentsEndpoint: Endpoint = {
  value: 'agents',
  label: 'My Agents',
  hasModels: false,
  icon: null,
};

describe('model selector utilities', () => {
  it('matches endpoint search aliases', () => {
    const results = filterItems([agentsEndpoint], 'marketplace', undefined, undefined);
    expect(results).toEqual([agentsEndpoint]);
  });

  it('matches localized Marketplace labels', () => {
    const localize = ((key: string) => {
      if (key === 'com_agents_marketplace') {
        return 'Tienda de Agentes';
      }
      if (key === 'com_ui_marketplace') {
        return 'Tienda';
      }
      return key;
    }) as ReturnType<typeof useLocalize>;

    const results = filterItems([agentsEndpoint], 'tienda', undefined, undefined, localize);
    expect(results).toEqual([agentsEndpoint]);
  });

  it('does not match agents when there are no selectable agent options', () => {
    const results = filterItems([disabledAgentsEndpoint], 'my agents', undefined, undefined);
    expect(results).toEqual([]);
  });
});
describe('getDisplayValue', () => {
  const localize = ((key: string, opts?: Record<string, unknown>) =>
    opts && '0' in opts ? `${key}:${opts[0]}` : key) as ReturnType<typeof useLocalize>;
  const base = { localize, mappedEndpoints: [agentsEndpoint], modelSpecs: [] };

  it('labels a selected agent explicitly', () => {
    const value = getDisplayValue({
      ...base,
      selectedValues: { endpoint: 'agents', model: 'agent_1', modelSpec: '' },
      agentsMap: { agent_1: { id: 'agent_1', name: 'Packer' } as never },
    });
    expect(value).toBe('com_ui_agent_selected_label:Packer');
  });

  it('asks the user to choose when the agents endpoint has no agent selected', () => {
    const value = getDisplayValue({
      ...base,
      selectedValues: { endpoint: 'agents', model: '', modelSpec: '' },
      agentsMap: { agent_1: { id: 'agent_1', name: 'Packer' } as never },
    });
    expect(value).toBe('com_ui_no_agent_selected');
  });

  it('says no agents are available when the loaded list is empty', () => {
    const value = getDisplayValue({
      ...base,
      selectedValues: { endpoint: 'agents', model: '', modelSpec: '' },
      agentsMap: {},
    });
    expect(value).toBe('com_ui_no_agents_available');
  });
});
