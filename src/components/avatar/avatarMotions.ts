export type AvatarAction =
  | 'greeting'
  | 'idle'
  | 'asking'
  | 'listening'
  | 'thinking'
  | 'positive'
  | 'neutral'
  | 'goodbye';

// Mappings verified against the shipped Haru Live2D model.
// Expressions and motions are model-specific; they are intentionally not assumed.
export const HARU_ACTIONS: Record<AvatarAction, { expression?: string; motion?: { group: string; index: number } }> = {
  greeting: { expression: 'F01', motion: { group: 'TapBody', index: 0 } },
  idle: { expression: 'F01', motion: { group: 'Idle', index: 0 } },
  asking: { expression: 'F05', motion: { group: 'TapBody', index: 2 } },
  listening: { expression: 'F01', motion: { group: 'Idle', index: 1 } },
  thinking: { expression: 'F08', motion: { group: 'TapBody', index: 3 } },
  positive: { expression: 'F02', motion: { group: 'TapBody', index: 1 } },
  neutral: { expression: 'F08', motion: { group: 'Idle', index: 0 } },
  goodbye: { expression: 'F01', motion: { group: 'TapBody', index: 0 } },
};
