/* eslint-env jest */

require('react-native-gesture-handler/jestSetup');

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Mock = () => React.createElement(View, { testID: 'datetime-picker' });
  Mock.DateTimePickerAndroid = { open: jest.fn() };
  return { __esModule: true, default: Mock, DateTimePickerAndroid: Mock.DateTimePickerAndroid };
});

require('react-native-reanimated').setUpTests();

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Mock = name =>
    function SvgMock(props) {
      return React.createElement(View, { ...props, testID: `svg-${name}` });
    };
  return {
    __esModule: true,
    default: Mock('Root'),
    Svg: Mock('Svg'),
    Circle: Mock('Circle'),
    Ellipse: Mock('Ellipse'),
    G: Mock('G'),
    Path: Mock('Path'),
    Polygon: Mock('Polygon'),
    Polyline: Mock('Polyline'),
    Line: Mock('Line'),
    Rect: Mock('Rect'),
    Text: Mock('Text'),
    TSpan: Mock('TSpan'),
    Defs: Mock('Defs'),
    LinearGradient: Mock('LinearGradient'),
    RadialGradient: Mock('RadialGradient'),
    Stop: Mock('Stop'),
    ClipPath: Mock('ClipPath'),
    Mask: Mock('Mask'),
    Use: Mock('Use'),
    Symbol: Mock('Symbol'),
  };
});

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
