/* eslint-env jest */

require('react-native-gesture-handler/jestSetup');

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    setItem: jest.fn((key, value) => {
      store.set(String(key), String(value));
      return Promise.resolve();
    }),
    getItem: jest.fn(key => {
      const v = store.get(String(key));
      return Promise.resolve(v === undefined ? null : v);
    }),
    removeItem: jest.fn(key => {
      store.delete(String(key));
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      store.clear();
      return Promise.resolve();
    }),
  };
});
