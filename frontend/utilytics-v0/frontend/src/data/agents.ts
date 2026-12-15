import type { Ability, AbilityCategory, AbilitySlot, Agent, AgentRole } from '@/types'

type AbilitySpec = [slot: AbilitySlot, name: string, category: AbilityCategory]

function agent(id: string, name: string, role: AgentRole, specs: AbilitySpec[]): Agent {
  const abilities: Ability[] = specs.map(([slot, abilityName, category]) => ({
    id: `${id}-${slot.toLowerCase()}`,
    agentId: id,
    name: abilityName,
    slot,
    category,
  }))
  return { id, name, role, abilities }
}

export const agents: Agent[] = [
  agent('omen', 'Omen', 'Controller', [
    ['C', 'Shrouded Step', 'movement'],
    ['Q', 'Paranoia', 'flash'],
    ['E', 'Dark Cover', 'smoke'],
    ['X', 'From the Shadows', 'ultimate'],
  ]),
  agent('brimstone', 'Brimstone', 'Controller', [
    ['C', 'Stim Beacon', 'heal'],
    ['Q', 'Incendiary', 'molly'],
    ['E', 'Sky Smoke', 'smoke'],
    ['X', 'Orbital Strike', 'ultimate'],
  ]),
  agent('viper', 'Viper', 'Controller', [
    ['C', 'Snake Bite', 'molly'],
    ['Q', 'Poison Cloud', 'smoke'],
    ['E', 'Toxic Screen', 'wall'],
    ['X', "Viper's Pit", 'ultimate'],
  ]),
  agent('sova', 'Sova', 'Initiator', [
    ['C', 'Owl Drone', 'recon'],
    ['Q', 'Shock Bolt', 'molly'],
    ['E', 'Recon Bolt', 'recon'],
    ['X', "Hunter's Fury", 'ultimate'],
  ]),
  agent('fade', 'Fade', 'Initiator', [
    ['C', 'Prowler', 'recon'],
    ['Q', 'Seize', 'molly'],
    ['E', 'Haunt', 'recon'],
    ['X', 'Nightfall', 'ultimate'],
  ]),
  agent('breach', 'Breach', 'Initiator', [
    ['C', 'Aftershock', 'molly'],
    ['Q', 'Flashpoint', 'flash'],
    ['E', 'Fault Line', 'flash'],
    ['X', 'Rolling Thunder', 'ultimate'],
  ]),
  agent('skye', 'Skye', 'Initiator', [
    ['C', 'Regrowth', 'heal'],
    ['Q', 'Trailblazer', 'recon'],
    ['E', 'Guiding Light', 'flash'],
    ['X', 'Seekers', 'ultimate'],
  ]),
  agent('kayo', 'KAY/O', 'Initiator', [
    ['C', 'FRAG/ment', 'molly'],
    ['Q', 'FLASH/drive', 'flash'],
    ['E', 'ZERO/point', 'recon'],
    ['X', 'NULL/cmd', 'ultimate'],
  ]),
  agent('killjoy', 'Killjoy', 'Sentinel', [
    ['C', 'Nanoswarm', 'molly'],
    ['Q', 'Alarmbot', 'trap'],
    ['E', 'Turret', 'trap'],
    ['X', 'Lockdown', 'ultimate'],
  ]),
  agent('cypher', 'Cypher', 'Sentinel', [
    ['C', 'Trapwire', 'trap'],
    ['Q', 'Cyber Cage', 'smoke'],
    ['E', 'Spycam', 'trap'],
    ['X', 'Neural Theft', 'ultimate'],
  ]),
  agent('sage', 'Sage', 'Sentinel', [
    ['C', 'Barrier Orb', 'wall'],
    ['Q', 'Slow Orb', 'molly'],
    ['E', 'Healing Orb', 'heal'],
    ['X', 'Resurrection', 'ultimate'],
  ]),
  agent('jett', 'Jett', 'Duelist', [
    ['C', 'Cloudburst', 'smoke'],
    ['Q', 'Updraft', 'movement'],
    ['E', 'Tailwind', 'movement'],
    ['X', 'Blade Storm', 'ultimate'],
  ]),
  agent('raze', 'Raze', 'Duelist', [
    ['C', 'Boom Bot', 'recon'],
    ['Q', 'Blast Pack', 'movement'],
    ['E', 'Paint Shells', 'molly'],
    ['X', 'Showstopper', 'ultimate'],
  ]),
]

export const CATEGORY_LABELS: Record<AbilityCategory, string> = {
  smoke: 'Smoke',
  flash: 'Flash',
  recon: 'Recon',
  molly: 'Damage / Molly',
  wall: 'Wall',
  trap: 'Trap / Placement',
  movement: 'Movement',
  heal: 'Heal / Buff',
  ultimate: 'Ultimate',
}
