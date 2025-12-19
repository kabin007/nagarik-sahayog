import React from 'react';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { StyleSheet, View, Text } from 'react-native';
import { COLORS } from '../constants/theme';

const MapRenderer = ({ region, onRegionChangeComplete, style, markers, polylines }) => {
    return (
        <MapView
            style={style}
            region={region}
            onRegionChangeComplete={onRegionChangeComplete}
        >
            {markers && markers.map((marker, index) => (
                <Marker
                    key={index}
                    coordinate={marker.coordinate}
                    title={marker.title}
                    description={marker.description}
                    pinColor={marker.pinColor}
                />
            ))}

            {polylines && polylines.map((polyline, index) => (
                <Polyline
                    key={index}
                    coordinates={polyline.coordinates}
                    strokeColor={polyline.strokeColor}
                    strokeWidth={polyline.strokeWidth}
                    lineDashPattern={polyline.lineDashPattern}
                />
            ))}
        </MapView>
    );
};

export default MapRenderer;
