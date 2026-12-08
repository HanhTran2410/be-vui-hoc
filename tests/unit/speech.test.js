// Chọn nguồn giọng đọc (SPEC mục 6): giọng máy trước, MP3 dự phòng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseSource, pickVietnameseVoice } from '../../app/js/speech.js';

const linh = { name: 'Linh', lang: 'vi-VN', localService: true };
const hoaimyOnline = { name: 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', localService: false };
const an = { name: 'Microsoft An - Vietnamese (Vietnam)', lang: 'vi-VN', localService: true };
const en = { name: 'Samantha', lang: 'en-US', localService: true };

test('mặc định (giọng máy): có giọng tiếng Việt cài sẵn → đọc bằng giọng máy, kể cả offline', () => {
  assert.equal(chooseSource({ mode: 'device', hasFile: true, voice: linh, online: false }), 'tts');
  assert.equal(chooseSource({ mode: 'device', hasFile: true, voice: linh, online: true }), 'tts');
});

test('mặc định: máy không có giọng tiếng Việt → dùng MP3; không có cả MP3 → chỉ hiện chữ', () => {
  assert.equal(chooseSource({ mode: 'device', hasFile: true, voice: null, online: true }), 'file');
  assert.equal(chooseSource({ mode: 'device', hasFile: false, voice: null, online: true }), 'none');
});

test('giọng online (Edge HoaiMy): có mạng dùng giọng máy, mất mạng chuyển sang MP3', () => {
  assert.equal(chooseSource({ mode: 'device', hasFile: true, voice: hoaimyOnline, online: true }), 'tts');
  assert.equal(chooseSource({ mode: 'device', hasFile: true, voice: hoaimyOnline, online: false }), 'file');
});

test('bố mẹ chọn "giọng Cú có sẵn": luôn MP3; câu nào thiếu MP3 thì mới dùng giọng máy', () => {
  assert.equal(chooseSource({ mode: 'files', hasFile: true, voice: linh, online: true }), 'file');
  assert.equal(chooseSource({ mode: 'files', hasFile: false, voice: linh, online: true }), 'tts');
});

test('chọn giọng tiếng Việt: ưu tiên HoaiMy khi có mạng; offline thì chỉ giọng cài sẵn; bỏ giọng không phải tiếng Việt', () => {
  assert.equal(pickVietnameseVoice([en, an, hoaimyOnline], true), hoaimyOnline);
  assert.equal(pickVietnameseVoice([en, an, hoaimyOnline], false), an);
  assert.equal(pickVietnameseVoice([en, linh], false), linh);
  assert.equal(pickVietnameseVoice([en], true), null);
  assert.equal(pickVietnameseVoice([], true), null);
});

test('bong bóng chữ của câu ghép: viết hoa đầu câu và sau . ! ? (cả chữ có dấu)', async () => {
  const { sentenceCase } = await import('../../app/js/speech.js');
  assert.equal(sentenceCase('Đúng rồi! quả bóng bay to nhưng nhẹ lắm!'), 'Đúng rồi! Quả bóng bay to nhưng nhẹ lắm!');
  assert.equal(sentenceCase('con gấu bông nặng bằng mấy khối gỗ nhỉ?'), 'Con gấu bông nặng bằng mấy khối gỗ nhỉ?');
  assert.equal(sentenceCase('ấm áp. ếch nhảy'), 'Ấm áp. Ếch nhảy');
  assert.equal(sentenceCase('Có bốn quả táo'), 'Có bốn quả táo');
});
