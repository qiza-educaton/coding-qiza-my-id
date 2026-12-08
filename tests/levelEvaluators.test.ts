import assert from 'node:assert/strict';
import test from 'node:test';
import { getLevelById } from '../src/data/levels';
import { createBlockInstance } from '../src/engine/blockRegistry';
import { evaluateLevelMission, runProgram } from '../src/engine/blockRunner';
import type { BlockInstance } from '../src/types/blocks';

async function executeAndEvaluate(levelId: number, blocks: BlockInstance[]) {
  const level = getLevelById(levelId);
  const finalState = await runProgram(blocks, level, true, () => false, {
    onStateChange: () => {},
    onActiveBlock: () => {},
  });
  return evaluateLevelMission(level, finalState, blocks);
}

// === LEVEL 1 ===
test('Level 1: LULUS jika menyusuri jalur ke finish dan mengucapkan "Sampai!"', async () => {
  const res = await executeAndEvaluate(1, [
    createBlockInstance('maju', { steps: 4 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
    createBlockInstance('katakan', { text: 'Sampai!', sec: 0.4 }),
  ]);
  assert.equal(res.passed, true);
});

test('Level 1: GAGAL jika lupa mengucapkan "Sampai!" atau bypass pakai teleport', async () => {
  const noSay = await executeAndEvaluate(1, [
    createBlockInstance('maju', { steps: 4 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(noSay.passed, false);

  const teleportBypass = await executeAndEvaluate(1, [
    createBlockInstance('ke_posisi', { x: 5, y: 1 }),
    createBlockInstance('katakan', { text: 'Sampai!', sec: 0.4 }),
  ]);
  assert.equal(teleportBypass.passed, false);
});

// === LEVEL 2 ===
test('Level 2: LULUS menggunakan blok Ulangi 3 kali', async () => {
  const res = await executeAndEvaluate(2, [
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
  assert.equal(res.passed, true);
});

test('Level 2: GAGAL jika menumpuk blok manual tanpa Ulangi atau pakai Ulangi 1 kali', async () => {
  const manualStack = await executeAndEvaluate(2, [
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

  const dummyLoop1 = await executeAndEvaluate(2, [
    {
      ...createBlockInstance('ulangi', { times: 1 }),
      children: [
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
      ],
    },
  ]);
  assert.equal(dummyLoop1.passed, false);
});

// === LEVEL 3 ===
test('Level 3: LULUS membentuk persegi 4 sisi dengan jeda Tunggu di tiap sudut', async () => {
  const res = await executeAndEvaluate(3, [
    {
      ...createBlockInstance('ulangi', { times: 4 }),
      children: [
        createBlockInstance('maju', { steps: 3 }),
        createBlockInstance('putar_kanan', { deg: 90 }),
        createBlockInstance('tunggu', { sec: 0.2 }),
      ],
    },
  ]);
  assert.equal(res.passed, true);
});

test('Level 3: GAGAL jika kembali ke awal tanpa blok Tunggu', async () => {
  const noWait = await executeAndEvaluate(3, [
    {
      ...createBlockInstance('ulangi', { times: 4 }),
      children: [
        createBlockInstance('maju', { steps: 3 }),
        createBlockInstance('putar_kanan', { deg: 90 }),
      ],
    },
  ]);
  assert.equal(noWait.passed, false);
});

// === LEVEL 4 ===
test('Level 4: LULUS dengan deteksi warna Kuning & Merah serta pesan peringatan', async () => {
  const res = await executeAndEvaluate(4, [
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
  assert.equal(res.passed, true);
});

test('Level 4: GAGAL jika berbelok manual tanpa sensor Jika menyentuh warna', async () => {
  const noColorSensor = await executeAndEvaluate(4, [
    createBlockInstance('maju', { steps: 3 }),
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
    createBlockInstance('katakan', { text: 'Belok', sec: 0.4 }),
    createBlockInstance('putar_kiri', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(noColorSensor.passed, false);
});

// === LEVEL 5 ===
test('Level 5: LULUS menghindari rintangan dengan Jika-Maka-Sebaliknya di dalam Ulangi', async () => {
  const res = await executeAndEvaluate(5, [
    {
      ...createBlockInstance('ulangi', { times: 10 }),
      children: [
        {
          ...createBlockInstance('jika_maka_sebaliknya', { condition: 'ada_rintangan_depan' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
          elseChildren: [createBlockInstance('maju', { steps: 1 })],
        },
      ],
    },
  ]);
  assert.equal(res.passed, true);
});

test('Level 5: GAGAL jika menabrak batu atau mengosongkan cabang Sebaliknya', async () => {
  const hitRock = await executeAndEvaluate(5, [
    createBlockInstance('maju', { steps: 5 }),
  ]);
  assert.equal(hitRock.passed, false);

  const emptyElse = await executeAndEvaluate(5, [
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [
        {
          ...createBlockInstance('jika_maka_sebaliknya', { condition: 'ada_rintangan_depan' }),
          children: [createBlockInstance('putar_kanan', { deg: 90 })],
          elseChildren: [],
        },
      ],
    },
  ]);
  assert.equal(emptyElse.passed, false);
});

// === LEVEL 6 ===
test('Level 6: LULUS mengumpulkan 3 koin dengan Set Skor ke 0 dan Ubah Skor +1', async () => {
  const res = await executeAndEvaluate(6, [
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
  assert.equal(res.passed, true);
});

test('Level 6: GAGAL jika langsung Set Skor ke 3 (bypass tanpa tambah skor tiap koin)', async () => {
  const hardcodedSkor = await executeAndEvaluate(6, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 3 }),
    {
      ...createBlockInstance('ulangi', { times: 3 }),
      children: [createBlockInstance('maju', { steps: 2 })],
    },
    createBlockInstance('putar_kanan', { deg: 90 }),
    createBlockInstance('maju', { steps: 2 }),
  ]);
  assert.equal(hardcodedSkor.passed, false);
});

// === LEVEL 7 ===
test('Level 7: LULUS menyelesaikan target sebelum timer Waktu habis dan cek kondisi Waktu', async () => {
  const res = await executeAndEvaluate(7, [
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
      children: [createBlockInstance('katakan', { text: 'Waktu Habis!', sec: 0.4 })],
      elseChildren: [createBlockInstance('katakan', { text: 'Menang!', sec: 0.4 })],
    },
  ]);
  assert.equal(res.passed, true);
});

test('Level 7: GAGAL jika waktu habis menjadi 0 atau tidak mengecek kondisi Waktu', async () => {
  const timeOut = await executeAndEvaluate(7, [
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
  assert.equal(timeOut.passed, false);
});

// === LEVEL 8 ===
test('Level 8: LULUS menangkap 3 target memakai Gerak ke posisi X,Y dan cek menyentuh target', async () => {
  const res = await executeAndEvaluate(8, [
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
  assert.equal(res.passed, true);
});

test('Level 8: GAGAL jika Set Skor ke 30 langsung tanpa cek Jika menyentuh target', async () => {
  const bypassSkor = await executeAndEvaluate(8, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 30 }),
    createBlockInstance('ke_posisi', { x: 2, y: 1 }),
    createBlockInstance('ke_posisi', { x: 5, y: 2 }),
    createBlockInstance('ke_posisi', { x: 3, y: 4 }),
  ]);
  assert.equal(bypassSkor.passed, false);
});

// === LEVEL 9 ===
test('Level 9: LULUS menggabungkan Loop, kondisi koin & warna, skor, dan pesan akhir', async () => {
  const res = await executeAndEvaluate(9, [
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
  assert.equal(res.passed, true);
});

test('Level 9: GAGAL jika lupa pesan akhir atau tidak memakai sensor warna', async () => {
  const missingSay = await executeAndEvaluate(9, [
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
  ]);
  assert.equal(missingSay.passed, false);
});

// === LEVEL 10 ===
test('Level 10: LULUS menyelesaikan labirin akhir, koin, skor, dan pesan akhir proyek', async () => {
  const res = await executeAndEvaluate(10, [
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
  assert.equal(res.passed, true);
});

test('Level 10: GAGAL jika bypass dengan teleport atau tidak memakai pesan akhir', async () => {
  const bypassTeleport = await executeAndEvaluate(10, [
    createBlockInstance('atur_variabel', { name: 'skor', value: 3 }),
    createBlockInstance('ke_posisi', { x: 7, y: 0 }),
    createBlockInstance('katakan', { text: 'Menang', sec: 0.4 }),
  ]);
  assert.equal(bypassTeleport.passed, false);

  const missingFinalMessage = await executeAndEvaluate(10, [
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
  ]);
  assert.equal(missingFinalMessage.passed, false);
});
