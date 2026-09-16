import React, { useEffect, useState } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, StyleSheet, Text, View, TouchableOpacity } from "react-native";

import { theme } from "@/themes";
import Chip from "@/components/ui/Chip";

interface UserProfileProps {
    name: string;
    email?: string;
    avatar?: string;
    username?: string;
    onEditPress?: () => void;
}

export default function UserProfile({
    name,
    avatar,
    username,
    onEditPress,
}: UserProfileProps) {
    const [imgError, setImgError] = React.useState(false);

    React.useEffect(() => {
        setImgError(false);
    }, [avatar]);

    const imageUri = !imgError && avatar && avatar.trim().length > 5
        ? avatar
        : "https://cdn-icons-png.flaticon.com/512/6858/6858504.png";

    return (
        <View style={styles.container}>
            <View style={styles.avatarWrapper}>
                <Image
                    source={{ uri: imageUri }}
                    style={styles.avatar}
                    onError={() => setImgError(true)}
                />

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onEditPress}
                    style={styles.editButton}
                >
                    <Ionicons
                        name="pencil"
                        size={18}
                        color={theme.colors.text.primary}
                    />
                </TouchableOpacity>
            </View>

            <Text numberOfLines={1} style={styles.name}>
                {name}
            </Text>

            {/* <Text numberOfLines={1} style={styles.email}>
                {email??"no"}
            </Text> */}
            <Chip
                label={username ?? ""}
            />
        </View>
    );
}

const AVATAR_SIZE = 110;

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingVertical: theme.spacing[6],
        gap: theme.spacing[1],
    },

    avatarWrapper: {
        position: "relative",
        marginBottom: theme.spacing[2],

    },

    avatar: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.surface.disabled,
        borderWidth: 3,
        borderColor: theme.colors.surface.primary,
        ...theme.shadow.md,
    },

    editButton: {
        position: "absolute",
        right: 0,
        bottom: 2,
        width: 34,
        height: 34,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.primary[500],
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: theme.colors.surface.primary,
        ...theme.shadow.sm,
    },

    name: {
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size["2xl"],
        lineHeight: theme.typography.lineHeight["2xl"],
        color: theme.colors.text.primary,
    },

    email: {
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.md,
        lineHeight: theme.typography.lineHeight.md,
        color: theme.colors.text.secondary,
    },
});