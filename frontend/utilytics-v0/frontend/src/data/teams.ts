import type { AgentRole, Player, Team } from '@/types'

/* All teams and players below are FICTIONAL demonstration entities. */

export const teams: Team[] = [
  {
    id: 'nwd',
    name: 'Northwind Esports',
    tag: 'NWD',
    region: 'EMEA',
    compositions: {
      ascent: ['omen', 'sova', 'killjoy', 'jett', 'kayo'],
      bind: ['brimstone', 'skye', 'cypher', 'raze', 'viper'],
      haven: ['omen', 'sova', 'killjoy', 'jett', 'breach'],
      split: ['omen', 'skye', 'cypher', 'raze', 'viper'],
      lotus: ['omen', 'fade', 'killjoy', 'raze', 'viper'],
    },
  },
  {
    id: 'kst',
    name: 'Kestrel Gaming',
    tag: 'KST',
    region: 'Americas',
    compositions: {
      ascent: ['omen', 'fade', 'killjoy', 'jett', 'sova'],
      bind: ['brimstone', 'fade', 'cypher', 'raze', 'viper'],
      haven: ['omen', 'fade', 'cypher', 'jett', 'breach'],
      split: ['omen', 'breach', 'cypher', 'raze', 'viper'],
      lotus: ['omen', 'fade', 'killjoy', 'raze', 'breach'],
    },
  },
  {
    id: 'vnt',
    name: 'Vanta Collective',
    tag: 'VNT',
    region: 'Pacific',
    compositions: {
      ascent: ['brimstone', 'sova', 'killjoy', 'jett', 'kayo'],
      bind: ['brimstone', 'skye', 'sage', 'raze', 'viper'],
      haven: ['omen', 'sova', 'killjoy', 'jett', 'kayo'],
      split: ['brimstone', 'skye', 'sage', 'raze', 'viper'],
      lotus: ['omen', 'fade', 'killjoy', 'raze', 'viper'],
    },
  },
  {
    id: 'obs',
    name: 'Obsidian Six',
    tag: 'OB6',
    region: 'EMEA',
    compositions: {
      ascent: ['omen', 'kayo', 'killjoy', 'jett', 'sova'],
      bind: ['viper', 'skye', 'cypher', 'raze', 'brimstone'],
      haven: ['omen', 'breach', 'killjoy', 'jett', 'sova'],
      split: ['omen', 'breach', 'sage', 'raze', 'viper'],
      lotus: ['omen', 'breach', 'killjoy', 'raze', 'fade'],
    },
  },
]

const ROLES: AgentRole[] = ['Controller', 'Initiator', 'Sentinel', 'Duelist', 'Initiator']

const HANDLES: Record<string, string[]> = {
  nwd: ['frostline', 'Aurel', 'kvist', 'Senna', 'brakk'],
  kst: ['talon', 'Mirel', 'quill', 'Dax', 'nyro'],
  vnt: ['umbra', 'Seo', 'hollow', 'Kaito', 'rift'],
  obs: ['basalt', 'Vey', 'flint', 'Oren', 'shard'],
}

export const players: Player[] = teams.flatMap((team) =>
  HANDLES[team.id].map((handle, index) => ({
    id: `${team.id}-p${index}`,
    teamId: team.id,
    handle,
    role: ROLES[index],
  })),
)
