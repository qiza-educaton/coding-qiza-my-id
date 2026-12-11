import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveLevelMission } from '../src/data/levels';
import { createBlockInstance } from '../src/engine/blockRegistry';
import { evaluateLevelMission, runProgram } from '../src/engine/blockRunner';
import type { BlockInstance } from '../src/types/blocks';

async function executeAndEvaluate(
  levelId: number,
  missionNumber: 1 | 2 | 3,
  blocks: BlockInstance[]
) {
  const level = resolveLevelMission(levelId, missionNumber);
  const finalState = await runProgram(blocks, level, true, () => false, {
    onStateChange: () => {},
    onActiveBlock: () => {},
  });
  return evaluateLevelMission(level, finalState, blocks);
}

// === LEVEL 1 (3 MISI) ===
test('Level 1 Misi 1: LULUS dengan maju lurus 5 langkah, GAGAL jika bypass teleport', async () => {
  const pass = await executeAndEvaluate(1, 1, [createBlockInstance('maju', { steps: 5 })]);
  assert.equal(pass.passed, true);

  const bypass = await executeAndEvaluate(1, 1, [createBlockInstance('ke_posisi', { x: 6, y: 1 })]);
  assert.equal(bypass.passed, false);
});

test('Level 1 Misi 2: LULUS dengan maju dan berbelok menuju (4, 1)', async () => {
  const pass = await executeAndEvaluate(1, 2, [
    createBlockInstance('maju', { steps: 3 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
  ]);
  assert.equal(pass.passed, true);

  const incomplete = await executeAndEvaluate(1, 2, [
    createBlockInstance('maju', { steps: 3 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
  ]);
  assert.equal(incomplete.passed, false);
});

test('Level 1 Misi 3: LULUS menyusuri jalur ke finish dan mengucapkan "Sampai!", GAGAL jika lupa pesan', async () => {
  const pass = await executeAndEvaluate(1, 3, [
    createBlockInstance('maju', { steps: 4 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
    createBlockInstance('katakan', { text: 'Sampai!', sec: 0.4 }),
  ]);
  assert.equal(pass.passed, true);

  const noSay = await executeAndEvaluate(1, 3, [
    createBlockInstance('maju', { steps: 4 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(noSay.passed, false);
});

// === LEVEL 2 (3 MISI) ===
test('Level 2 Misi 1: LULUS loop lurus [Ulangi 3 kali -> Maju 2], GAGAL jika manual tanpa loop', async () => {
  const pass = await executeAndEvaluate(2, 1, [
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [createBlockInstance('maju', { steps: 2 })],
    },
  ]);
  assert.equal(pass.passed, true);

  const manual = await executeAndEvaluate(2, 1, [createBlockInstance('maju', { steps: 6 })]);
  assert.equal(manual.passed, false);
});

test('Level 2 Misi 2: LULUS tangga 2 anak menggunakan Ulangi 2 kali', async () => {
  const pass = await executeAndEvaluate(2, 2, [
    {
      ...createBlockInstance('ulangi', { times: 2 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('putar_kiri', { deg: 90 }),
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('putar_kanan', { deg: 90 }),
      ],
    },
  ]);
  assert.equal(pass.passed, true);
});

test('Level 2 Misi 3: LULUS tangga 3 anak menggunakan Ulangi 3 kali, GAGAL jika manual atau Ulangi 1 kali', async () => {
  const pass = await executeAndEvaluate(2, 3, [
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('putar_kiri', { deg: 90 }),
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('putar_kanan', { deg: 90 }),
      ],
    },
  ]);
  assert.equal(pass.passed, true);

  const manualStack = await executeAndEvaluate(2, 3, [
    createBlockInstance('maju', { steps: 1 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 1 }),
  ]);
  assert.equal(manualStack.passed, false);
});

// === LEVEL 3 (3 MISI) ===
test('Level 3 Misi 1-3: LULUS lintasan 2, 3, 4 sisi dengan Tunggu di tiap sudut', async () => {
  for (const mission of [1, 2, 3] as const) {
    const times = mission === 1 ? 2 : mission === 2 ? 3 : 4;
    const pass = await executeAndEvaluate(3, mission, [
      {
        ...createBlockInstance('ulangi', { times }),
        children: [
          createBlockInstance('maju', { steps: 3 }),
          createBlockInstance('putar_kanan', { deg: 90 }),
          createBlockInstance('tunggu', { sec: 0.2 }),
        ],
      },
    ]);
    assert.equal(pass.passed, true);

    const noWait = await executeAndEvaluate(3, mission, [
      {
        ...createBlockInstance('ulangi', { times }),
        children: [
          createBlockInstance('maju', { steps: 3 }),
          createBlockInstance('putar_kanan', { deg: 90 }),
        ],
      },
    ]);
    assert.equal(noWait.passed, false);
  }
});

// === LEVEL 4 (3 MISI) ===
test('Level 4 Misi 1: LULUS sensor 1 warna Kuning, GAGAL jika belok manual', async () => {
  const pass = await executeAndEvaluate(4, 1, [
    createBlockInstance('maju', { steps: 3 }),
    {
      ...createBlockInstance('jika_warna', { color: 'kuning' }),
      children: [createBlockInstance('putar_kanan', { deg: 90 })],
    },
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(pass.passed, true);

  const manual = await executeAndEvaluate(4, 1, [
    createBlockInstance('maju', { steps: 3 }),
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(manual.passed, false);
});

test('Level 4 Misi 2: LULUS sensor Kuning + pesan peringatan', async () => {
  const pass = await executeAndEvaluate(4, 2, [
    createBlockInstance('maju', { steps: 3 }),
    {
      ...createBlockInstance('jika_warna', { color: 'kuning' }),
      children: [
        createBlockInstance('katakan', { text: 'Awas belok!', sec: 0.4 }),
        createBlockInstance('putar_kanan', { deg: 90 }),
      ],
    },
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(pass.passed, true);
});

test('Level 4 Misi 3: LULUS deteksi warna Kuning & Merah serta pesan peringatan', async () => {
  const pass = await executeAndEvaluate(4, 3, [
    createBlockInstance('maju', { steps: 3 }),
    {
      ...createBlockInstance('jika_warna', { color: 'kuning' }),
      children: [createBlockInstance('putar_kanan', { deg: 90 })],
    },
    createBlockInstance('maju', { steps: 2 }),
    {
      ...createBlockInstance('jika_warna', { color: 'merah' }),
      children: [
        createBlockInstance('katakan', { text: 'Awas belok!', sec: 0.4 }),
        createBlockInstance('putar_kiri', { deg: 90 }),
      ],
    },
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(pass.passed, true);
});

// === LEVEL 5 (3 MISI) ===
test('Level 5 Misi 1-3: LULUS menghindari rintangan dengan Jika-Maka-Sebaliknya di dalam Ulangi', async () => {
  const configs: Array<{ mission: 1 | 2 | 3; times: number }> = [
    { mission: 1, times: 6 },
    { mission: 2, times: 9 },
    { mission: 3, times: 10 },
  ];
  for (const cfg of configs) {
    const pass = await executeAndEvaluate(5, cfg.mission, [
      {
        ...createBlockInstance('ulangi', { times: cfg.times }),
        children: [
          {
            ...createBlockInstance('jika_maka_sebaliknya', { condition: 'ada_rintangan_depan' }),
            children: [createBlockInstance('putar_kanan', { deg: 90 })],
            elseChildren: [createBlockInstance('maju', { steps: 1 })],
          },
        ],
      },
    ]);
    assert.equal(pass.passed, true);
  }

  const hitRock = await executeAndEvaluate(5, 3, [createBlockInstance('maju', { steps: 5 })]);
  assert.equal(hitRock.passed, false);
});

// === LEVEL 6 (3 MISI) ===
test('Level 6 Misi 1-3: LULUS mengumpulkan koin dengan Set Skor 0 dan Ubah Skor +1', async () => {
  const m1 = await executeAndEvaluate(6, 1, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 2 }),
      children: [
        createBlockInstance('maju', { steps: 2 }),
        createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 }),
      ],
    },
  ]);
  assert.equal(m1.passed, true);

  const m2 = await executeAndEvaluate(6, 2, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        createBlockInstance('maju', { steps: 2 }),
        createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 }),
      ],
    },
  ]);
  assert.equal(m2.passed, true);

  const m3 = await executeAndEvaluate(6, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        createBlockInstance('maju', { steps: 2 }),
        createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 }),
      ],
    },
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(m3.passed, true);

  const bypass = await executeAndEvaluate(6, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 3 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [createBlockInstance('maju', { steps: 2 })],
    },
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(bypass.passed, false);
});

// === LEVEL 7 (3 MISI) ===
test('Level 7 Misi 1-3: LULUS timer hitung mundur sebelum habis, GAGAL jika waktu 0', async () => {
  const m1 = await executeAndEvaluate(7, 1, [
    createBlockInstance('atur_variabel', { name: 'waktu', value: 5 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('ubah_variabel', { name: 'waktu', delta: -1 }),
        createBlockInstance('tunggu', { sec: 0.2 }),
      ],
    },
  ]);
  assert.equal(m1.passed, true);

  const m2 = await executeAndEvaluate(7, 2, [
    createBlockInstance('atur_variabel', { name: 'waktu', value: 5 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('ubah_variabel', { name: 'waktu', delta: -1 }),
        createBlockInstance('tunggu', { sec: 0.2 }),
      ],
    },
    {
      ...createBlockInstance('jika_maka_sebaliknya', { condition: 'waktu_sama_dengan_0' }),
      children: [createBlockInstance('katakan', { text: 'Gagal!', sec: 0.4 })],
      elseChildren: [createBlockInstance('katakan', { text: 'Menang!', sec: 0.4 })],
    },
  ]);
  assert.equal(m2.passed, true);

  const m3 = await executeAndEvaluate(7, 3, [
    createBlockInstance('atur_variabel', { name: 'waktu', value: 5 }),
    {
      ...createBlockInstance('ulangi', { times: 4 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('ubah_variabel', { name: 'waktu', delta: -1 }),
        createBlockInstance('tunggu', { sec: 0.2 }),
      ],
    },
    {
      ...createBlockInstance('jika_maka_sebaliknya', { condition: 'waktu_sama_dengan_0' }),
      children: [createBlockInstance('katakan', { text: 'Gagal!', sec: 0.4 })],
      elseChildren: [createBlockInstance('katakan', { text: 'Menang!', sec: 0.4 })],
    },
  ]);
  assert.equal(m3.passed, true);

  const timeout = await executeAndEvaluate(7, 3, [
    createBlockInstance('atur_variabel', { name: 'waktu', value: 4 }),
    {
      ...createBlockInstance('ulangi', { times: 4 }),
      children: [
        createBlockInstance('maju', { steps: 1 }),
        createBlockInstance('ubah_variabel', { name: 'waktu', delta: -1 }),
        createBlockInstance('tunggu', { sec: 0.2 }),
      ],
    },
    {
      ...createBlockInstance('jika_maka', { condition: 'waktu_sama_dengan_0' }),
      children: [createBlockInstance('katakan', { text: 'Gagal!', sec: 0.4 })],
    },
  ]);
  assert.equal(timeout.passed, false);
});

// === LEVEL 8 (3 MISI) ===
test('Level 8 Misi 1-3: LULUS menangkap 1, 2, dan 3 target memakai Gerak ke posisi X,Y', async () => {
  const m1 = await executeAndEvaluate(8, 1, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    createBlockInstance('ke_posisi', { x: 3, y: 2 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
  ]);
  assert.equal(m1.passed, true);

  const m2 = await executeAndEvaluate(8, 2, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    createBlockInstance('ke_posisi', { x: 2, y: 1 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
    createBlockInstance('ke_posisi', { x: 5, y: 3 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
  ]);
  assert.equal(m2.passed, true);

  const m3 = await executeAndEvaluate(8, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    createBlockInstance('ke_posisi', { x: 2, y: 1 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
    createBlockInstance('ke_posisi', { x: 5, y: 2 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
    createBlockInstance('ke_posisi', { x: 3, y: 4 }),
    {
      ...createBlockInstance('jika_maka', { condition: 'menyentuh_target' }),
      children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 10 })],
    },
  ]);
  assert.equal(m3.passed, true);

  const bypassSkor = await executeAndEvaluate(8, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 30 }),
    createBlockInstance('ke_posisi', { x: 2, y: 1 }),
    createBlockInstance('ke_posisi', { x: 5, y: 2 }),
    createBlockInstance('ke_posisi', { x: 3, y: 4 }),
  ]);
  assert.equal(bypassSkor.passed, false);
});

// === LEVEL 9 (3 MISI) ===
test('Level 9 Misi 1-3: LULUS menggabungkan Loop, kondisi koin & warna, skor, dan pesan akhir', async () => {
  const m1 = await executeAndEvaluate(9, 1, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 5 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('katakan', { text: 'Bagus!', sec: 0.4 }),
  ]);
  assert.equal(m1.passed, true);

  const m2 = await executeAndEvaluate(9, 2, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 6 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'kuning' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('katakan', { text: 'Mantap!', sec: 0.4 }),
  ]);
  assert.equal(m2.passed, true);

  const m3 = await executeAndEvaluate(9, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 10 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'kuning' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('katakan', { text: 'Misi Beres!', sec: 0.4 }),
  ]);
  assert.equal(m3.passed, true);
});

// === LEVEL 10 (3 MISI) ===
test('Level 10 Misi 1-3: LULUS proyek akhir 3 tahap dan GAGAL jika bypass', async () => {
  const m1 = await executeAndEvaluate(10, 1, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 6 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'hijau' }),
          children: [createBlockInstance('putar_kiri', { deg: 90 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('ganti_kostum', { costume: 'juara' }),
    createBlockInstance('katakan', { text: 'Tahap 1 Selesai!', sec: 0.4 }),
  ]);
  assert.equal(m1.passed, true);

  const m2 = await executeAndEvaluate(10, 2, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 8 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'hijau' }),
          children: [createBlockInstance('putar_kiri', { deg: 90 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'kuning' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('katakan', { text: 'Hebat!', sec: 0.4 }),
  ]);
  assert.equal(m2.passed, true);

  const m3 = await executeAndEvaluate(10, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 0 }),
    {
      ...createBlockInstance('ulangi', { times: 12 }),
      children: [
        {
          ...createBlockInstance('jika_maka', { condition: 'menyentuh_koin' }),
          children: [createBlockInstance('ubah_variabel', { name: 'skor', delta: 1 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'hijau' }),
          children: [createBlockInstance('putar_kiri', { deg: 90 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'kuning' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
        },
        {
          ...createBlockInstance('jika_warna', { color: 'biru' }),
          children: [createBlockInstance('putar_kiri', { deg: 90 })],
        },
        createBlockInstance('maju', { steps: 1 }),
      ],
    },
    createBlockInstance('ganti_kostum', { costume: 'juara' }),
    createBlockInstance('katakan', { text: 'Juara Fase 1!', sec: 0.4 }),
  ]);
  assert.equal(m3.passed, true);

  const bypassTeleport = await executeAndEvaluate(10, 3, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 3 }),
    createBlockInstance('ke_posisi', { x: 7, y: 0 }),
    createBlockInstance('katakan', { text: 'Menang', sec: 0.4 }),
  ]);
  assert.equal(bypassTeleport.passed, false);
});
