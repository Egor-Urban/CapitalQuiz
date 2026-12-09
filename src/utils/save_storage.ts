// ./src/utils/save_storage.ts

import { read_stats, empty_stats } from './stats_data';

const LEGACY_VAULT_SALT = 'CQ_SEC_VAULT_9f8b2c1e_2024';
const SAVE_KEY = 'capital_quiz_save';
const SAVE_VERSION = 1;



function compute_hash(data: string) {
  let hash = 0x811c9dc5;
  const str = data + LEGACY_VAULT_SALT;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, '0');
}


function decrypt_payload(vault_string: string) {
  try {
    const dot_index = vault_string.indexOf('.');
    if (dot_index === -1) {
      return null;
    }
    const stored_hash = vault_string.substring(0, dot_index);
    const encoded = vault_string.substring(dot_index + 1);
    let encrypted = '';
    try {
      encrypted = atob(encoded);
    } catch {
      encrypted = decodeURIComponent(encoded);
    }
    let plain_text = '';
    for (let i = 0; i < encrypted.length; i++) {
      const char_code = encrypted.charCodeAt(i);
      const key_char = LEGACY_VAULT_SALT.charCodeAt(i % LEGACY_VAULT_SALT.length);
      plain_text += String.fromCharCode(char_code ^ key_char);
    }
    if (compute_hash(plain_text) !== stored_hash) {
      return null;
    }

    return plain_text;
  } catch {
    return null;
  }
}


function read_legacy(key: string, vault_key: string) {
  const vault = localStorage.getItem(vault_key);
  if (vault) {
    const text = decrypt_payload(vault);
    if (text !== null) {
      return JSON.parse(text);
    }
  }
  const text = localStorage.getItem(key);
  if (text !== null) {
    return JSON.parse(text);
  }

  return null;
}


function valid_coins(value: unknown) {
  if (typeof value === 'number' && Number.isSafeInteger(value)) {
    return value;
  }

  return 0;
}


export function load_save() {
  let coins = 0;
  let stats = empty_stats();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const save = JSON.parse(raw);
      if (save && save.version === SAVE_VERSION) {
        return { coins: valid_coins(save.coins), stats: read_stats(save.stats) };
      }
    }
  } catch {}
  try {
    coins = valid_coins(read_legacy('capital_quiz_coins', '_cq_v_c89a'));
  } catch {}
  try {
    stats = read_stats(read_legacy('capital_quiz_stats', '_cq_v_s42b'));
  } catch {}

  return { coins, stats };
}


export function write_save(save: ReturnType<typeof load_save>) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, ...save }));

    return true;
  } catch {
    return false;
  }
}
