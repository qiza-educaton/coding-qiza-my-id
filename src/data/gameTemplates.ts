import type { GameBlockInstance, GameTemplateDefinition } from '../types/gameStudio';

let seq = 1;
function b(
  type: GameBlockInstance['type'],
  params: GameBlockInstance['params'] = {},
  children?: GameBlockInstance[]
): GameBlockInstance {
  return {
    id: `tpl_b_${seq++}`,
    type,
    params,
    children,
  };
}

export const GAME_TEMPLATES: GameTemplateDefinition[] = [
  {
    id: 'coin_chase',
    title: 'Kejar Koin Emas',
    subtitle: 'Gerakkan Robot 4 arah untuk kumpulkan 50 skor!',
    tier: 'pro_included',
    creditCost: 0,
    backdrop: 'meadow',
    accentColor: '#10B981',
    project: {
      title: 'Kejar Koin Emas',
      templateId: 'coin_chase',
      backdrop: 'meadow',
      initialLives: 3,
      sprites: [
        {
          id: 'sp_robot_1',
          name: 'Robot QIZA',
          kind: 'robot',
          role: 'player',
          x: 70,
          y: 130,
          dir: 0,
          visible: true,
          scripts: [
            b('on_key', { key: 'right' }, [
              b('point_dir', { dir: '0' }),
              b('move_steps', { steps: 9 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'left' }, [
              b('point_dir', { dir: '180' }),
              b('move_steps', { steps: 9 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'up' }, [
              b('point_dir', { dir: '270' }),
              b('move_steps', { steps: 9 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'down' }, [
              b('point_dir', { dir: '90' }),
              b('move_steps', { steps: 9 }),
              b('bounce_edge'),
            ]),
          ],
        },
        {
          id: 'sp_coin_1',
          name: 'Koin Emas',
          kind: 'coin',
          role: 'collectible',
          x: 260,
          y: 130,
          dir: 0,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('forever', {}, [
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'koin' }),
                  b('change_score', { delta: 10 }),
                  b('go_to_random'),
                ]),
                b('if_score_reach', { target: 50 }, [
                  b('play_sfx', { sound: 'menang' }),
                  b('win_game', { text: 'Hebat! 50 Koin Terkumpul!' }),
                ]),
              ]),
            ]),
          ],
        },
      ],
    },
  },
  {
    id: 'meteor_dodge',
    title: 'Hindari Meteor',
    subtitle: 'Kendalikan Roket, ambil bintang & hindari meteor!',
    tier: 'pro_included',
    creditCost: 0,
    backdrop: 'space',
    accentColor: '#3B82F6',
    project: {
      title: 'Hindari Meteor',
      templateId: 'meteor_dodge',
      backdrop: 'space',
      initialLives: 3,
      sprites: [
        {
          id: 'sp_rocket_2',
          name: 'Roket',
          kind: 'rocket',
          role: 'player',
          x: 70,
          y: 130,
          dir: 0,
          visible: true,
          scripts: [
            b('on_key', { key: 'right' }, [b('change_x', { dx: 9 }), b('bounce_edge')]),
            b('on_key', { key: 'left' }, [b('change_x', { dx: -9 }), b('bounce_edge')]),
            b('on_key', { key: 'up' }, [b('change_y', { dy: -9 }), b('bounce_edge')]),
            b('on_key', { key: 'down' }, [b('change_y', { dy: 9 }), b('bounce_edge')]),
          ],
        },
        {
          id: 'sp_meteor_2',
          name: 'Meteor',
          kind: 'meteor',
          role: 'enemy',
          x: 220,
          y: 50,
          dir: 90,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('point_dir', { dir: '90' }),
              b('forever', {}, [
                b('move_steps', { steps: 5 }),
                b('bounce_edge'),
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'gagal' }),
                  b('change_lives', { delta: -1 }),
                  b('go_to_xy', { x: 220, y: 40 }),
                ]),
              ]),
            ]),
          ],
        },
        {
          id: 'sp_star_2',
          name: 'Bintang',
          kind: 'star',
          role: 'collectible',
          x: 300,
          y: 190,
          dir: 0,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('forever', {}, [
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'koin' }),
                  b('change_score', { delta: 10 }),
                  b('go_to_random'),
                ]),
                b('if_score_reach', { target: 50 }, [
                  b('play_sfx', { sound: 'menang' }),
                  b('win_game', { text: 'Roket Selamat!' }),
                ]),
              ]),
            ]),
          ],
        },
      ],
    },
  },
  {
    id: 'maze_escape',
    title: 'Penjaga Piala',
    subtitle: 'Hindari patroli Alien untuk menyentuh Piala Finish!',
    tier: 'pro_included',
    creditCost: 0,
    backdrop: 'arena',
    accentColor: '#F59E0B',
    project: {
      title: 'Penjaga Piala',
      templateId: 'maze_escape',
      backdrop: 'arena',
      initialLives: 3,
      sprites: [
        {
          id: 'sp_robot_3',
          name: 'Robot QIZA',
          kind: 'robot',
          role: 'player',
          x: 45,
          y: 130,
          dir: 0,
          visible: true,
          scripts: [
            b('on_key', { key: 'right' }, [
              b('point_dir', { dir: '0' }),
              b('move_steps', { steps: 8 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'left' }, [
              b('point_dir', { dir: '180' }),
              b('move_steps', { steps: 8 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'up' }, [
              b('point_dir', { dir: '270' }),
              b('move_steps', { steps: 8 }),
              b('bounce_edge'),
            ]),
            b('on_key', { key: 'down' }, [
              b('point_dir', { dir: '90' }),
              b('move_steps', { steps: 8 }),
              b('bounce_edge'),
            ]),
          ],
        },
        {
          id: 'sp_alien_3',
          name: 'Alien Penjaga',
          kind: 'alien',
          role: 'enemy',
          x: 180,
          y: 45,
          dir: 90,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('point_dir', { dir: '90' }),
              b('forever', {}, [
                b('move_steps', { steps: 6 }),
                b('bounce_edge'),
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'gagal' }),
                  b('change_lives', { delta: -1 }),
                  b('say_msg', { text: 'Tertangkap!' }),
                ]),
              ]),
            ]),
          ],
        },
        {
          id: 'sp_trophy_3',
          name: 'Piala Finish',
          kind: 'trophy',
          role: 'goal',
          x: 315,
          y: 130,
          dir: 0,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('forever', {}, [
                b('if_touching', { target: 'player' }, [
                  b('change_score', { delta: 50 }),
                  b('play_sfx', { sound: 'menang' }),
                  b('win_game', { text: 'Piala Berhasil Diraih!' }),
                ]),
              ]),
            ]),
          ],
        },
      ],
    },
  },
  {
    id: 'space_shooter',
    title: 'Space Shooter (Tembak Alien)',
    subtitle: 'Tekan Spasi untuk menembak Laser ke Alien luar angkasa!',
    tier: 'premium_credit',
    creditCost: 10,
    backdrop: 'space',
    accentColor: '#8B5CF6',
    project: {
      title: 'Space Shooter',
      templateId: 'space_shooter',
      backdrop: 'space',
      initialLives: 3,
      sprites: [
        {
          id: 'sp_rocket_4',
          name: 'Roket Tempur',
          kind: 'rocket',
          role: 'player',
          x: 180,
          y: 220,
          dir: 270,
          visible: true,
          scripts: [
            b('on_key', { key: 'left' }, [b('change_x', { dx: -10 }), b('bounce_edge')]),
            b('on_key', { key: 'right' }, [b('change_x', { dx: 10 }), b('bounce_edge')]),
          ],
        },
        {
          id: 'sp_laser_4',
          name: 'Laser',
          kind: 'laser',
          role: 'projectile',
          x: 180,
          y: 20,
          dir: 270,
          visible: false,
          scripts: [
            b('on_key', { key: 'space' }, [
              b('go_to_sprite', { target: 'player' }),
              b('show_sprite'),
              b('play_sfx', { sound: 'meow' }),
              b('wait_sec', { sec: 0.2 }),
            ]),
            b('on_start', {}, [
              b('point_dir', { dir: '270' }),
              b('forever', {}, [b('move_steps', { steps: 11 })]),
            ]),
          ],
        },
        {
          id: 'sp_alien_4',
          name: 'Alien UFO',
          kind: 'alien',
          role: 'enemy',
          x: 100,
          y: 50,
          dir: 0,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('point_dir', { dir: '0' }),
              b('forever', {}, [
                b('move_steps', { steps: 5 }),
                b('bounce_edge'),
                b('if_touching', { target: 'projectile' }, [
                  b('play_sfx', { sound: 'koin' }),
                  b('change_score', { delta: 10 }),
                  b('go_to_xy', { x: 60, y: 50 }),
                ]),
                b('if_score_reach', { target: 50 }, [
                  b('play_sfx', { sound: 'menang' }),
                  b('win_game', { text: 'Alien Dikalahkan!' }),
                ]),
              ]),
            ]),
          ],
        },
      ],
    },
  },
  {
    id: 'sky_jumper',
    title: 'Lompat Rintangan',
    subtitle: 'Lompat dengan Spasi hindari Meteor & raih Bintang!',
    tier: 'premium_credit',
    creditCost: 10,
    backdrop: 'night_city',
    accentColor: '#EC4899',
    project: {
      title: 'Lompat Rintangan',
      templateId: 'sky_jumper',
      backdrop: 'night_city',
      initialLives: 3,
      sprites: [
        {
          id: 'sp_cat_5',
          name: 'Kucing Pelompat',
          kind: 'cat',
          role: 'player',
          x: 80,
          y: 210,
          dir: 0,
          visible: true,
          scripts: [
            b('on_key', { key: 'space' }, [
              b('play_sfx', { sound: 'melompat' }),
              b('change_y', { dy: -75 }),
              b('wait_sec', { sec: 0.35 }),
              b('change_y', { dy: 75 }),
            ]),
            b('on_key', { key: 'left' }, [b('change_x', { dx: -8 }), b('bounce_edge')]),
            b('on_key', { key: 'right' }, [b('change_x', { dx: 8 }), b('bounce_edge')]),
          ],
        },
        {
          id: 'sp_meteor_5',
          name: 'Meteor',
          kind: 'meteor',
          role: 'enemy',
          x: 320,
          y: 210,
          dir: 180,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('point_dir', { dir: '180' }),
              b('forever', {}, [
                b('move_steps', { steps: 6 }),
                b('bounce_edge'),
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'gagal' }),
                  b('change_lives', { delta: -1 }),
                  b('go_to_xy', { x: 320, y: 210 }),
                ]),
              ]),
            ]),
          ],
        },
        {
          id: 'sp_star_5',
          name: 'Bintang Langit',
          kind: 'star',
          role: 'collectible',
          x: 200,
          y: 120,
          dir: 0,
          visible: true,
          scripts: [
            b('on_start', {}, [
              b('forever', {}, [
                b('if_touching', { target: 'player' }, [
                  b('play_sfx', { sound: 'koin' }),
                  b('change_score', { delta: 10 }),
                  b('go_to_xy', { x: 260, y: 120 }),
                ]),
                b('if_score_reach', { target: 50 }, [
                  b('play_sfx', { sound: 'menang' }),
                  b('win_game', { text: 'Juara Lompat!' }),
                ]),
              ]),
            ]),
          ],
        },
      ],
    },
  },
];

export const BLANK_GAME_TEMPLATE: GameTemplateDefinition = {
  id: 'blank_canvas',
  title: 'Kanvas Kosong',
  subtitle: 'Mulai dari nol & rancang karakter sesukamu!',
  tier: 'pro_included',
  creditCost: 0,
  backdrop: 'ocean',
  accentColor: '#0EA5E9',
  project: {
    title: 'Game Kreasiku',
    templateId: 'blank_canvas',
    backdrop: 'ocean',
    initialLives: 3,
    sprites: [
      {
        id: 'sp_blank_1',
        name: 'Robot QIZA',
        kind: 'robot',
        role: 'player',
        x: 90,
        y: 130,
        dir: 0,
        visible: true,
        scripts: [
          b('on_key', { key: 'right' }, [
            b('point_dir', { dir: '0' }),
            b('move_steps', { steps: 8 }),
            b('bounce_edge'),
          ]),
          b('on_key', { key: 'left' }, [
            b('point_dir', { dir: '180' }),
            b('move_steps', { steps: 8 }),
            b('bounce_edge'),
          ]),
        ],
      },
      {
        id: 'sp_blank_2',
        name: 'Koin Emas',
        kind: 'coin',
        role: 'collectible',
        x: 260,
        y: 130,
        dir: 0,
        visible: true,
        scripts: [
          b('on_start', {}, [
            b('forever', {}, [
              b('if_touching', { target: 'player' }, [
                b('play_sfx', { sound: 'koin' }),
                b('change_score', { delta: 10 }),
                b('go_to_random'),
              ]),
            ]),
          ]),
        ],
      },
    ],
  },
};

export function getAllTemplates(): GameTemplateDefinition[] {
  return [...GAME_TEMPLATES, BLANK_GAME_TEMPLATE];
}

export function getTemplateById(id: string): GameTemplateDefinition {
  return getAllTemplates().find((t) => t.id === id) ?? GAME_TEMPLATES[0];
}
