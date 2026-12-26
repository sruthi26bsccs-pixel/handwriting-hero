jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  countTodayAttempts,
  getChildAttempts,
  isSameLocalDay,
  saveChildAttempt,
} from '../src/utils/practiceLog';

describe('practiceLog helpers', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('isSameLocalDay matches dates on the same local calendar day', () => {
    const ref = new Date(2026, 11, 25, 15, 0, 0);
    const morning = new Date(2026, 11, 25, 8, 30, 0).toISOString();
    const yesterday = new Date(2026, 11, 24, 23, 59, 0).toISOString();

    expect(isSameLocalDay(morning, ref)).toBe(true);
    expect(isSameLocalDay(yesterday, ref)).toBe(false);
    expect(isSameLocalDay('invalid-date', ref)).toBe(false);
  });

  test('countTodayAttempts counts only attempts from the reference day', () => {
    const ref = new Date(2026, 11, 25, 15, 0, 0);
    const attempts = [
      { id: '1', createdAt: new Date(2026, 11, 25, 9, 0, 0).toISOString() },
      { id: '2', createdAt: new Date(2026, 11, 25, 14, 0, 0).toISOString() },
      { id: '3', createdAt: new Date(2026, 11, 24, 18, 0, 0).toISOString() },
    ];
    expect(countTodayAttempts(attempts, ref)).toBe(2);
  });

  test('keeps saved practice attempts strictly isolated per child ID', async () => {
    const attemptA = { id: 'a1', childId: 'child_a', target: 'A', createdAt: new Date().toISOString() };
    const attemptB = { id: 'b1', childId: 'child_b', target: 'B', createdAt: new Date().toISOString() };

    expect(await saveChildAttempt('child_a', attemptA)).toBe(true);
    expect(await saveChildAttempt('child_b', attemptB)).toBe(true);

    const childAAttempts = await getChildAttempts('child_a');
    const childBAttempts = await getChildAttempts('child_b');

    expect(childAAttempts.map((a) => a.id)).toEqual(['a1']);
    expect(childBAttempts.map((b) => b.id)).toEqual(['b1']);
  });
});
