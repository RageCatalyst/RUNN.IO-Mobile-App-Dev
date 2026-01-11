import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MainScreen from './Screens/MainScreen';
import SocialFeedScreen from './Screens/SocialFeedScreen';
import FactionMapScreen from './Screens/FactionMapScreen';
import FactionInitialScreen from './Screens/FactionInitialScreen';
import FactionHubScreen from './Screens/FactionHubScreen';
import RunStartScreen from './Screens/RunStartScreen';
import RunningScreen from './Screens/RunningScreen';
import BtmStTest from './Screens/BottomsheetTest';
import LoginScreen from './Screens/LoginScreen';
import ProfileScreen from './Screens/ProfileScreen';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

const Stack = createNativeStackNavigator();

export default function App() {
	
	useEffect(() => {
		LogBox.ignoreLogs(['VirtualizedList: You have a large list that is slow to update']);
	}, []);

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<BottomSheetModalProvider>
				<SafeAreaProvider>
					<NavigationContainer>
						<Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
							<Stack.Screen name="Login" component={LoginScreen} />
							
							<Stack.Screen name="Main">
								{(props: any) => <MainScreen {...props} currentUserId={props.route.params?.currentUserId} />}
							</Stack.Screen>

							<Stack.Screen name="SocialFeed" component={SocialFeedScreen} />
							<Stack.Screen name="FactionInitial" component={FactionInitialScreen} />
							<Stack.Screen name="FactionHub" component={FactionHubScreen} />
							<Stack.Screen name="FactionMap" component={FactionMapScreen} />
							<Stack.Screen name="RunStart" component={RunStartScreen} />
							<Stack.Screen name="Running" component={RunningScreen} />
							<Stack.Screen name="BtmStTest" component={BtmStTest} />
							<Stack.Screen name="Profile" component={ProfileScreen} />
						</Stack.Navigator>
					</NavigationContainer>
					<StatusBar style="auto" />
				</SafeAreaProvider>
			</BottomSheetModalProvider>
		</GestureHandlerRootView>
	);
}
