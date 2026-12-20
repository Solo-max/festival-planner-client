import { describe, expect, it } from 'vitest';
import { normalizeServerUrl, validateEvent, SERVER_STORAGE_KEY } from '../src/api.js';

describe('настройка подключения', () => {
  it('использует ключ localStorage', () => expect(SERVER_STORAGE_KEY).toBe('festivalPlannerServerUrl'));
  it('нормализует адрес', () => expect(normalizeServerUrl(' http://localhost:3000/ ')).toBe('http://localhost:3000'));
  it('отклоняет неправильный адрес', () => expect(() => normalizeServerUrl('не адрес')).toThrow());
  it('разрешает только HTTP и HTTPS', () => expect(() => normalizeServerUrl('ftp://example.com')).toThrow());
});
describe('валидация мероприятия', () => {
  const valid = {title:'Открытие',location:'Главная сцена',date:'2026-07-10',startTime:'10:00',endTime:'11:00',category:'Музыка'};
  it('принимает корректные данные', () => expect(validateEvent(valid)).toBe(''));
  it('проверяет обязательные поля', () => expect(validateEvent({title:'Тест'})).toContain('обязательные'));
  it('проверяет порядок времени', () => expect(validateEvent({...valid,startTime:'12:00'})).toContain('позже'));
});