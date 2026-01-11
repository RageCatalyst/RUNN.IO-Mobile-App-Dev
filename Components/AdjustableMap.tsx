import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { MapViewProps, PROVIDER_GOOGLE, Polyline, Polygon } from 'react-native-maps';
import * as Location from 'expo-location';

interface AdjustableMapProps extends MapViewProps {
	interactive?: boolean;
	showUserLocation?: boolean;
	runPath?: { latitude: number; longitude: number }[];
	territories?: { id: string; path: { latitude: number; longitude: number }[]; colorHex?: string }[];
}

const hexToRgba = (hex: string, alpha: number) => {
	const cleanHex = hex.replace('#', '');
	// invalid hex
	if (cleanHex.length !== 6) return `rgba(128, 128, 128, ${alpha})`;
	
	const r = parseInt(cleanHex.substring(0, 2), 16);
	const g = parseInt(cleanHex.substring(2, 4), 16);
	const b = parseInt(cleanHex.substring(4, 6), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

function AdjustableMap(props: AdjustableMapProps) {
	const mapRef = useRef<MapView>(null);
	const [isMapReady, setIsMapReady] = useState(false);

	// Determine if we should show user location. 
    // If showUserLocation is explicitly provided, use it.
    // Otherwise, default to true if interactive is true (or undefined), and false if interactive is false.
    const shouldShowLocation = props.showUserLocation !== undefined 
        ? props.showUserLocation 
        : (props.interactive !== false);

	const handleMapReady = async () => {
		setIsMapReady(true);

		if (shouldShowLocation) {
			try {
				const { status } = await Location.requestForegroundPermissionsAsync();
				if (status !== 'granted') {
					console.warn('Permission to access location was denied');
					return;
				}
				
				const location = await Location.getCurrentPositionAsync({
					accuracy: Location.Accuracy.Balanced,
				});

				mapRef.current?.animateToRegion({
					latitude: location.coords.latitude,
					longitude: location.coords.longitude,
					latitudeDelta: 0.015,
					longitudeDelta: 0.0121,
				}, 1000);
			} catch (error) {
				console.warn('Error fetching location:', error);
			}
		}

		if (props.onMapReady) {
			props.onMapReady();
		}
	};

	useEffect(() => {
		if (!isMapReady) return;

		if (props.runPath && props.runPath.length > 0 && props.interactive === false) {
			const lastPoint = props.runPath[props.runPath.length - 1];
			mapRef.current?.animateToRegion({
				latitude: lastPoint.latitude,
				longitude: lastPoint.longitude,
				latitudeDelta: 0.002,
				longitudeDelta: 0.002,
			}, 500);
		} else if (props.territories && props.territories.length > 0 && props.interactive === false) {
			const allPoints = props.territories.flatMap(t => t.path);
			if (allPoints.length > 0) {
				mapRef.current?.fitToCoordinates(allPoints, {
					edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
					animated: true,
				});
			}
		}
	}, [props.runPath, props.territories, props.interactive, isMapReady]);

	return (
		<MapView
			ref={mapRef}
			provider={PROVIDER_GOOGLE}
			showsUserLocation={shouldShowLocation}
			showsMyLocationButton={shouldShowLocation}
			scrollEnabled={props.interactive !== false}
			zoomEnabled={props.interactive !== false}
			rotateEnabled={props.interactive !== false}
			pitchEnabled={props.interactive !== false}
			{...props}
			onMapReady={handleMapReady}
			style={[styles.defaultStyle, props.style]}
		>
			{props.runPath && (
				<Polyline
					coordinates={props.runPath}
					strokeColor="#E09040"
					strokeWidth={4}
				/>
			)}
			{props.territories && props.territories.map((territory) => (
				<Polygon
					key={territory.id}
					coordinates={territory.path}
					fillColor={hexToRgba(territory.colorHex || '#808080', 0.5)}
					strokeColor={hexToRgba(territory.colorHex || '#808080', 1)}
					strokeWidth={2}
				/>
			))}
			{props.children}
		</MapView>
	);
}

const styles = StyleSheet.create({
	defaultStyle: {
		width: '100%',
		height: '100%',
	},
});

export default React.memo(AdjustableMap);
