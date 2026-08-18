import React, { useState } from "react";

import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { Theme } from "../../constants/theme";


type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;

  placeholder?: string;

  secureTextEntry?: boolean;

  keyboardType?: "default" | "email-address" | "numeric";

  error?: string;

  autoCapitalize?: "none" | "sentences" | "words";
};


export default function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  error,
  autoCapitalize = "none",
}: Props) {


  const [showPassword, setShowPassword] = useState(false);


  const isPassword = secureTextEntry;


  return (

    <View style={styles.container}>

      <Text style={styles.label}>
        {label}
      </Text>


      <View style={styles.inputContainer}>

        <TextInput

          value={value}

          onChangeText={onChangeText}

          placeholder={placeholder}

          placeholderTextColor={
            Theme.colors.textSecondary
          }

          keyboardType={keyboardType}

          autoCapitalize={autoCapitalize}

          secureTextEntry={
            isPassword && !showPassword
          }

          style={styles.input}

        />


        {isPassword && (

          <Pressable
            onPress={() =>
              setShowPassword(!showPassword)
            }
          >

            <Ionicons

              name={
                showPassword
                  ? "eye-off"
                  : "eye"
              }

              size={22}

              color={
                Theme.colors.textSecondary
              }

            />

          </Pressable>

        )}

      </View>


      {error && (

        <Text style={styles.error}>
          {error}
        </Text>

      )}

    </View>

  );
}



const styles = StyleSheet.create({

  container: {

    marginBottom: Theme.spacing.lg,

  },


  label: {

    marginBottom: Theme.spacing.sm,

    color: Theme.colors.textPrimary,

    fontSize: Theme.typography.caption,

    fontWeight: "600",

  },


  inputContainer: {

    height: 56,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      Theme.colors.surface,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

    borderRadius:
      Theme.radius.medium,

    paddingHorizontal: 16,

  },


  input: {

    flex: 1,

    height: "100%",

    fontSize:
      Theme.typography.body,

    color:
      Theme.colors.textPrimary,

  },


  error: {

    marginTop: 5,

    color:
      Theme.colors.error,

    fontSize: 12,

  },


});