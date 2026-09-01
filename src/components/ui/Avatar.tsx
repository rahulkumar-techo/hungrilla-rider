import React from 'react';
import {
    Image,
    ImageSourcePropType,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import Ionicons from '@react-native-vector-icons/ionicons';

import { theme } from '@/themes';

interface AvatarProps {
    source?: ImageSourcePropType | { uri: string };
    name?: string;
    size?: number;
    icon?: IoniconsIconName;
    onPress?: () => void;
    online?: boolean;
}

const Avatar = ({
    source,
    name,
    size = 48,
    icon = 'person',
    onPress,
    online = false,
}: AvatarProps) => {
    const borderRadius = size / 2;

    const initials =
        name
            ?.trim()
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')
            .toUpperCase() || '';

    const Container = onPress ? Pressable : View;

    return (
        <Container
            onPress={onPress}
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    borderRadius,
                },
            ]}
        >
            {source ? (
                <Image
                    source={source}
                    style={{
                        width: size,
                        height: size,
                        borderRadius,
                    }}
                />
            ) : initials ? (
                <View
                    style={[
                        styles.placeholder,
                        {
                            width: size,
                            height: size,
                            borderRadius,
                        },
                    ]}
                >
                    <Text
                        style={[
                            styles.initials,
                            {
                                fontSize: size * 0.38,
                            },
                        ]}
                    >
                        {initials}
                    </Text>
                </View>
            ) : (
                <View
                    style={[
                        styles.placeholder,
                        {
                            width: size,
                            height: size,
                            borderRadius,
                        },
                    ]}
                >
                    <Ionicons
                        name={icon}
                        size={size * 0.45}
                        color={theme.colors.surface.primary}
                    />
                </View>
            )}

            {online && (
                <View
                    style={[
                        styles.online,
                        {
                            width: size * 0.24,
                            height: size * 0.24,
                            borderRadius: size * 0.12,
                            right: size * 0.05,
                            bottom: size * 0.05,
                        },
                    ]}
                />
            )}
        </Container>
    );
};

export default Avatar;

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },

    placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.surface.primary,
    },

    initials: {
        fontWeight: '700',
        color: theme.colors.text.primary,
    },

    online: {
        position: 'absolute',
        backgroundColor: '#22C55E',
        borderWidth: 2,
        borderColor: '#fff',
    },
});