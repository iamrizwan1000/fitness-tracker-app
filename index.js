/**
 * @format
 * Keep this file light: register the app name before loading the full app tree.
 * A failing import in App would otherwise skip AppRegistry.registerComponent.
 */

import 'react-native-gesture-handler';
import 'react-native-worklets';
import 'react-native-reanimated';
import { AppRegistry } from 'react-native';
import { enableScreens } from 'react-native-screens';
import { name as appName } from './app.json';

enableScreens();

AppRegistry.registerComponent(appName, () => require('./App').default);
